import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, withHashLocation } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Title } from '@angular/platform-browser';
import { ColorModeService, FormDirective } from '@coreui/angular';
import { IconSetService } from '@coreui/icons-angular';

import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { navItems } from './layout/default-layout/_nav';
import { DefaultLayoutComponent } from './layout/default-layout/default-layout.component';
import { DashboardComponent } from './views/dashboard/dashboard.component';
import { NewprojectComponent } from './views/academyc/newproject/newproject.component';
import { RedoprojectComponent } from './views/academyc/redoproject/redoproject.component';
import { VerifyprojectComponent } from './views/academyc/verifyproject/verifyproject.component';
import { LaunchprojectComponent } from './views/academyc/launchproject/launchproject.component';
import { ViewprojectComponent } from './views/academyc/viewproject/viewproject.component';
import { LoginComponent } from './views/pages/login/login.component';
import { RegisterComponent } from './views/pages/register/register.component';
import { Page404Component } from './views/pages/page404/page404.component';
import { Page500Component } from './views/pages/page500/page500.component';

describe('Flujos de negocio ESAM (migración Angular 22 / CoreUI 5.7)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter(routes, withHashLocation()),
        IconSetService,
        ColorModeService
      ]
    }).compileComponents();
  });

  describe('Identidad y recursos ESAM', () => {
    it('mantiene idioma español, base relativa, título y logo ESAM', () => {
      const indexHtml = readFileSync(resolve('src/index.html'), 'utf8');
      expect(indexHtml).toContain('<html lang="es">');
      expect(indexHtml).toContain('<base href="./">');
      expect(indexHtml).toContain('<title>ESAM Escuela de Negocios</title>');
      expect(existsSync(resolve('src/assets/images/logo_esam_web.png'))).toBe(true);
    });

    it('establece el título y el conjunto de iconos de ESAM al arrancar', () => {
      const fixture = TestBed.createComponent(AppComponent);
      fixture.detectChanges();
      expect(TestBed.inject(Title).getTitle()).toBe('ESAM GLOBAL ENTERPRISES');
      expect(Object.keys(TestBed.inject(IconSetService).icons).length).toBeGreaterThan(0);
    });

    it('configura el almacenamiento y evento del modo de color de ESAM', () => {
      TestBed.createComponent(AppComponent).detectChanges();
      const colorMode = TestBed.inject(ColorModeService);
      expect(colorMode.localStorageItemName()).toBe('esam2-frontend-theme-default');
      expect(colorMode.eventName()).toBe('ColorSchemeChange');
    });

    it('aplica el tema solicitado por parámetro ?theme=', async () => {
      const fixture = TestBed.createComponent(AppComponent);
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      await router.navigateByUrl('/dashboard?theme=dark');
      await new Promise((done) => setTimeout(done, 20));
      expect(TestBed.inject(ColorModeService).colorMode()).toBe('dark');
    });
  });

  describe('Navegación y rutas', () => {
    it('redirige la raíz y las rutas desconocidas al dashboard', async () => {
      const harness = await RouterTestingHarness.create('/');
      expect(harness.routeNativeElement?.textContent).toBeTruthy();
      expect(TestBed.inject(Router).url).toBe('/dashboard');
    });

    it.each([
      ['/dashboard', DashboardComponent],
      ['/academyc', NewprojectComponent],
      ['/academyc/newproject', NewprojectComponent],
      ['/academyc/redoproject', RedoprojectComponent],
      ['/academyc/verifyproject', VerifyprojectComponent],
      ['/academyc/launchproject', LaunchprojectComponent],
      ['/academyc/viewproject', ViewprojectComponent],
      ['/login', LoginComponent],
      ['/register', RegisterComponent],
      ['/404', Page404Component],
      ['/500', Page500Component]
    ])('resuelve la ruta %s al componente esperado', async (url, componentType) => {
      const harness = await RouterTestingHarness.create(url);
      const rendered = harness.routeDebugElement?.query(By.directive(componentType))?.componentInstance
        ?? harness.routeDebugElement?.componentInstance;
      expect(rendered).toBeInstanceOf(componentType);
    });

    it('todas las URLs activas del menú ESAM apuntan a rutas implementadas', () => {
      const activeUrls = navItems
        .filter((item) => item.url && !item.title)
        .flatMap((item) => item.children?.length
          ? item.children.map((c) => c.url!).filter(Boolean)
          : [item.url!]);

      expect(activeUrls).toEqual([
        '/dashboard',
        '/academyc/newproject',
        '/academyc/redoproject',
        '/academyc/verifyproject',
        '/academyc/launchproject',
        '/academyc/viewproject',
        '/login',
        '/register',
        '/404',
        '/500'
      ]);
      expect(activeUrls.every((url) => String(url).startsWith('/'))).toBe(true);
    });

    it('renderiza el layout ESAM con el logo y ng-scrollbar v19', () => {
      const fixture: ComponentFixture<DefaultLayoutComponent> = TestBed.createComponent(DefaultLayoutComponent);
      fixture.detectChanges();
      const html: string = fixture.nativeElement.innerHTML;
      expect(html).toContain('assets/images/logo_esam_web.png');
      expect(html).toContain('ng-scrollbar');
      expect(html).toContain('visibleonscroll');
      expect(fixture.componentInstance.navItems.some((i) => i.name === 'Gestión Académica')).toBe(true);
    });
  });

  describe('Flujos de Gestión Académica (academyc)', () => {
    it(' Nuevo Proyecto: valida campos ESAM y alterna estados de envío y reset', () => {
      const fixture = TestBed.createComponent(NewprojectComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      const html: string = fixture.nativeElement.innerHTML;

      expect(html).toContain('Registro de');
      expect(html).toContain('id="projectcase"');
      expect(html).toContain('id="setheadquarter"');
      expect(html).toContain('id="projecttittle"');
      expect(html).toContain('ESAM SUCRE 2');
      expect(html).toContain('Diplomado');

      component.onSubmit1();
      fixture.detectChanges();
      expect(component.customStylesValidated).toBe(true);

      component.onReset1();
      fixture.detectChanges();
      expect(component.customStylesValidated).toBe(false);

      component.onSubmit2();
      expect(component.browserDefaultsValidated).toBe(true);
      component.onReset2();
      expect(component.browserDefaultsValidated).toBe(false);

      component.onSubmit3();
      expect(component.tooltipValidated).toBe(true);
      component.onReset3();
      expect(component.tooltipValidated).toBe(false);
    });

    it.each([
      ['Modificar Proyecto', RedoprojectComponent, 'tooltipValidated'],
      ['Verificar Proyecto', VerifyprojectComponent, 'tooltipValidated'],
      ['Lanzar Proyecto', LaunchprojectComponent, 'customStylesValidated']
    ])('%s: activa la validación al enviar el formulario', (_label, componentType, flag) => {
      const fixture = TestBed.createComponent(componentType);
      fixture.detectChanges();
      const component = fixture.componentInstance as unknown as { onSubmit1(): void } & Record<string, unknown>;
      expect(fixture.nativeElement.querySelector('form')).toBeTruthy();
      expect(component[flag]).toBe(false);
      component.onSubmit1();
      fixture.detectChanges();
      expect(component[flag]).toBe(true);
    });

    it('Ver Proyectos: renderiza la vista de proyectos', () => {
      const fixture = TestBed.createComponent(ViewprojectComponent);
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('viewproject works!');
    });
  });
});
