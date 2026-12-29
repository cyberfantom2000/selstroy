import { TagsContainer } from "./tags-container.mjs";


export class ProjectItem {
    constructor(registry) {
        this.id = null;
        this.element = registry.getTemplate('project-item-template');
        this.title = this.element.querySelector('[name="title"]');
        this.mobilePreview = this.element.querySelector('source');
        this.image = this.element.querySelector('img');

        this.tagsContainer = new TagsContainer({
            container: this.element.querySelector('[name="tags-container"]'),
            registry: registry
        });
    }

    update(data) {
        this.id = data.id;
        this.title.textContent = data.title ?? 'unknown';
        this.mobilePreview.srcset = data.previewImage?.url ?? '';
        this.image.src = data.catalogPreviewImage?.url ?? data.previewImage?.url ?? '';
        this.element.href = data.url ?? '';

        this.tagsContainer.clear();
        if (data.tags) {
            const tags = data.tags.split(',');
            this.tagsContainer.add(tags);
        }
    }
}
