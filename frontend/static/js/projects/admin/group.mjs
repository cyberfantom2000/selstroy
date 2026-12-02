import { AdminProjectItem } from "./item.mjs";
import { AdminApartmentsContainer } from "./apartments-container.mjs";
import { ApartmentEvents } from "../../core/events.mjs";
import { AdminProjectUnitsContainer } from './units-container.mjs';


export class AdminProjectGroup {
    constructor({ registry, bus }) {    
        this.registry = registry;
        this.bus = bus;
        this.element = registry.getTemplate('project-group-admin-template');
        this.tabs = ['project', 'layouts', 'units'];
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

        this.apartments = new AdminApartmentsContainer({
            element: this.element.querySelector('[name="apartments-container"]'),
            registry: registry, 
            bus: bus
        });

        this.apartments.createClicked = () => this.bus.emit(ApartmentEvents.Request.Apartment.Create, {projectId: this.project.data.id});
        this.units = new AdminProjectUnitsContainer({
            element: this.element.querySelector('[name="units-container"]'),
            registry: registry,
            bus: bus,
        });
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
        for (const name of this.tabs) {
            const tab = this.element.querySelector(`[name="${name}-tab"]`);
            const panel = this.element.querySelector(`[name="${name}-panel"]`);
            tab.id = `project-${data.id}-${name}-tab`;
            panel.id = `project-${data.id}-${name}-panel`;
            tab.setAttribute('aria-controls', panel.id);
            panel.setAttribute('aria-labelledby', tab.id);
        }
        this.project.update(data);
    }

    updateApartments(data) {
        this.apartments.update(data);
        this.units.update(data);
        this.element.querySelector('[name="layouts-count"]').textContent = `(${data.length})`;
        this.element.querySelector('[name="units-count"]').textContent = `(${data.reduce((sum, layout) => sum + layout.floors.length, 0)})`;
        this.element.querySelector('[name="units-empty"]').classList.toggle('hidden', data.length > 0);
    }
};
