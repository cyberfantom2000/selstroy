import { ProjectEvents } from "../../core/events.mjs";
import { ProjectPreviewItem } from "./project-preview-item.mjs";


export class ProjectsPreviewContainer {
    constructor({ registry, bus }) {
        this.registry = registry;
        this.bus = bus;
        this.items = new Map();

        this.container = registry.get('projects-preview-container');

        this.bus.on(ProjectEvents.Update, (projects) => this.projectsChanged(projects));
        this.bus.on(ProjectEvents.Clear, () => this.clear());
    }

    projectsChanged(projects) {
        const newIds = new Set(projects.map(i => i.id));
        for (const [id, item] of this.items.entries()) {
            if (!newIds.has(id)) {
                item.element.remove();
                this.items.delete(id);
            }
        }

        projects.forEach((data, index) => {
            if (!this.items.has(data.id))
                this.items.set(data.id, new ProjectPreviewItem(this.registry));

            const item = this.items.get(data.id);
            item.update(data);
            if (this.container.children[index] !== item.element)
                this.container.insertBefore(item.element, this.container.children[index] ?? null);
        });
    }

    clear() {
        while (this.container.firstChild)
            this.container.removeChild(this.container.firstChild);
    }
}
