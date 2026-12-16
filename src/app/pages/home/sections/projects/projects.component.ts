import { Component, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { AnimateOnScrollDirective } from '../../../../shared/directives/animate-on-scroll.directive';

export type ProjectCategory = 'frontend' | 'backend';

export interface Project {
  id: number;
  title: string;
  category: ProjectCategory;
  descriptionKey: string;
  technologies: string[];
  liveUrl: string;
  githubUrl: string;
  imageUrl: string;
}

@Component({
    selector: 'app-projects',
    imports: [CommonModule, TranslatePipe, AnimateOnScrollDirective],
    templateUrl: './projects.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './projects.component.scss'
})
export class ProjectsComponent {
  projects: Project[] = [
    // ---------- Frontend ----------
    {
      id: 1,
      title: 'DABubble',
      category: 'frontend',
      descriptionKey: 'projects.items.dabubble',
      technologies: ['Angular', 'TypeScript', 'Firebase', 'Node.js', 'Docker'],
      liveUrl: 'https://dabubble.dimit.cc/',
      githubUrl: 'https://github.com/milosdimi/DABubbleNew',
      imageUrl: 'assets/projects/dabubble.webp',
    },
    {
      id: 2,
      title: 'Join',
      category: 'frontend',
      descriptionKey: 'projects.items.join',
      technologies: ['JavaScript', 'Firebase', 'n8n', 'Claude AI'],
      liveUrl: 'https://join.dimit.cc/',
      githubUrl: 'https://github.com/milosdimi/join-kanban',
      imageUrl: 'assets/projects/join-kanban.webp',
    },
    {
      id: 3,
      title: 'El Pollo Loco',
      category: 'frontend',
      descriptionKey: 'projects.items.pollo',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      liveUrl: 'https://elpollo.dimit.cc/',
      githubUrl: 'https://github.com/milosdimi/el_pollo_final',
      imageUrl: 'assets/projects/el-pollo-loco-game.webp',
    },
    // ---------- Backend ----------
    {
      id: 4,
      title: 'Videoflix',
      category: 'backend',
      descriptionKey: 'projects.items.videoflix',
      technologies: ['Python', 'Django REST', 'PostgreSQL', 'Redis', 'Docker'],
      liveUrl: 'https://videoflix.dimit.cc/',
      githubUrl: 'https://github.com/milosdimi/videoflex',
      imageUrl: 'assets/projects/videoflix.webp',
    },
    {
      id: 5,
      title: 'Coderr',
      category: 'backend',
      descriptionKey: 'projects.items.coderr',
      technologies: ['Python', 'Django', 'Django REST', 'REST API'],
      liveUrl: 'https://coderr.dimit.cc/',
      githubUrl: 'https://github.com/milosdimi/coderr-backend',
      imageUrl: 'assets/projects/coderr.webp',
    },
    {
      id: 6,
      title: 'Quizly',
      category: 'backend',
      descriptionKey: 'projects.items.quizly',
      technologies: ['Python', 'Django REST', 'Gemini AI', 'Whisper', 'Linux'],
      liveUrl: 'https://quizly.dimit.cc/',
      githubUrl: 'https://github.com/milosdimi/quizly-backend',
      imageUrl: 'assets/projects/quizly.webp',
    },
  ];

  /** Both lists, rendered one below the other. */
  readonly groups: { labelKey: string; items: Project[] }[] = [
    { labelKey: 'projects.groups.frontend', items: this.projects.filter((p) => p.category === 'frontend') },
    { labelKey: 'projects.groups.backend', items: this.projects.filter((p) => p.category === 'backend') },
  ];

  hoveredProjectId: number | null = null;
  selectedProject: Project | null = null;
  /** Icon per technology (null = text only). */
  techIconMap: Record<string, string> = {
    HTML: 'tech/html.svg',
    CSS: 'tech/css.svg',
    JavaScript: 'tech/javascript.svg',
    TypeScript: 'tech/typescript.svg',
    Angular: 'tech/angular.svg',
    Firebase: 'tech/firebase.svg',
    Supabase: 'tech/supabase.svg',
    'Node.js': 'nodejs.svg',
    Docker: 'tech/docker.svg',
    Git: 'tech/git.svg',
    'REST API': 'tech/rest-api.svg',
    Python: 'tech/python.svg',
    Django: 'tech/django.svg',
    'Django REST': 'tech/django-rest.svg',
    PostgreSQL: 'tech/postgresql.svg',
    Redis: 'tech/redis.svg',
    Linux: 'tech/linux.svg',
    n8n: 'tech/n8n.svg',
  };


  trackById(_: number, p: Project): number {
    return p.id;
  }

  setHover(projectId: number | null): void {
    this.hoveredProjectId = projectId;
  }

  openProject(project: Project): void {
    this.selectedProject = project;
    this.hoveredProjectId = null;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  }

  closeProject(): void {
    this.selectedProject = null;
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }

  nextProject(): void {
    if (!this.selectedProject) return;

    const idx = this.projects.findIndex(
      (p) => p.id === this.selectedProject!.id,
    );
    const next = this.projects[(idx + 1) % this.projects.length];
    this.selectedProject = next;
    this.hoveredProjectId = null;
  }

  getProjectNumber(id: number): string {
    return id.toString().padStart(2, '0');
  }

  getTechIcon(tech: string): string | null {
    const icon = this.techIconMap[tech];
    return icon ? `assets/icons/${icon}` : null;
  }

  get previewProject(): Project | null {
    if (this.selectedProject) return this.selectedProject;
    if (this.hoveredProjectId == null) return null;
    return this.projects.find((p) => p.id === this.hoveredProjectId) ?? null;
  }

  @HostListener('window:keydown.escape')
  onEsc(): void {
    if (this.selectedProject) {
      this.closeProject();
    }
  }
}
