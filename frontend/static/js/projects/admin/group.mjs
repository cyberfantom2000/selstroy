import { AdminProjectItem } from "./item.mjs";
import { AdminApartmentsContainer } from "./apartments-container.mjs";
import { ApartmentEvents, ProjectEvents } from "../../core/events.mjs";


export class AdminProjectGroup {
    constructor({ registry, bus }) {    
        this.registry = registry;
        this.bus = bus;
        this.element = registry.getTemplate('project-group-admin-template');
        this.tabs = ['project', 'layouts'];
        for (const [index, name] of this.tabs.entries()) {
            const tab = this.element.querySelector(`[name="${name}-tab"]`);
            tab.onclick = () => this.selectPanel(name);
            tab.onkeydown = event => {
                let next = null;
                if (event.key === 'ArrowRight')
                    next = (index + 1) % this.tabs.length;

                if (event.key === 'ArrowLeft')
                    next = (index + this.tabs.length - 1) % this.tabs.length;

                if (event.key === 'Home')
                    next = 0;

                if (event.key === 'End')
                    next = this.tabs.length - 1;

                if (next !== null) {
                    event.preventDefault();
                    this.selectPanel(this.tabs[next]);
                    this.element.querySelector(`[name="${this.tabs[next]}-tab"]`).focus();
                }
            };
        }
        this.selectPanel('project');

        this.project = new AdminProjectItem({registry: registry, bus: bus});
        this.element.querySelector('[name="project-container"]').appendChild(this.project.element);
        this.previewButton = this.element.querySelector('[name="preview-button"]');
        this.draftButton = this.element.querySelector('[name="draft-button"]');
        this.draftButton.onclick = () => this.bus.emit(ProjectEvents.Request.Project.ToggleDraft, this.project.data);
        const deleteButton = this.element.querySelector('[name="delete-button"]');
        deleteButton.onclick = () => this.bus.emit(ProjectEvents.Request.Project.Remove, this.project.data);

        this.apartments = new AdminApartmentsContainer({
            element: this.element.querySelector('[name="apartments-container"]'),
            registry: registry, 
            bus: bus
        });

        this.apartments.createClicked = () => this.bus.emit(ApartmentEvents.Request.Apartment.Create, {projectId: this.project.data.id});
        this.updateApartments([]);
    }

    selectPanel(selected) {
        for (const name of this.tabs) {
            const active = name === selected;
            const tab = this.element.querySelector(`[name="${name}-tab"]`);
            tab.setAttribute('aria-selected', String(active));
            tab.tabIndex = active ? 0 : -1;
            this.element.querySelector(`[name="${name}-panel"]`).classList.toggle('hidden', !active);
        }
    }

    updateProject(data) {
        this.element.querySelector('[name="project-title"]').textContent = data.title;
        this.element.querySelector('[name="publication"]').textContent = data.isDraft ? 'Черновик' : 'Опубликован';
        this.previewButton.href = data.url;
        this.previewButton.classList.toggle('hidden', data.isDraft);
        this.draftButton.title = data.isDraft ? 'Опубликовать' : 'В черновики';
        this.draftButton.setAttribute('aria-label', this.draftButton.title);
        this.draftButton.classList.toggle('text-primary-500', data.isDraft);
        this.draftButton.classList.toggle('dark:text-primary-500', data.isDraft);

        for (const name of this.tabs) {
            const tab = this.element.querySelector(`[name="${name}-tab"]`);
            const panel = this.element.querySelector(`[name="${name}-panel"]`);
            tab.id = `project-${data.id}-${name}-tab`;
            panel.id = `project-${data.id}-${name}-panel`;
            tab.setAttribute('aria-controls', panel.id);
            panel.setAttribute('aria-labelledby', tab.id);
        }
        this.project.update(data);
        this.apartments.updateProject(data);
    }

    updateApartments(data) {
        this.apartments.update(data, this.project.data);
        this.element.querySelector('[name="layouts-count"]').textContent = `(${data.length})`;
    }
};
