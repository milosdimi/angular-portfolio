import { Component, ChangeDetectionStrategy } from '@angular/core';

import { HeroComponent } from './sections/hero/hero.component';
import { AboutComponent } from './sections/about/about.component';
import { SkillsComponent } from './sections/skills/skills.component';
import { ProjectsComponent } from './sections/projects/projects.component';
import { ReferencesComponent } from './sections/references/references.component';
import { ContactComponent } from './sections/contact/contact.component';

@Component({
    selector: 'app-home',
    imports: [
        HeroComponent,
        AboutComponent,
        SkillsComponent,
        ProjectsComponent,
        ReferencesComponent,
        ContactComponent,
    ],
    templateUrl: './home.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './home.component.scss'
})
export class HomeComponent {}
