import { Page } from "../../pages/page.mjs";
import { GalleryEvents } from "../../core/events.mjs";
import { EditableImage } from "../../components/editable-image.mjs";


export class AdminGallerySubpage extends Page {
    constructor({registry, bus}) {
        super({pageContainer: registry.get('gallery-subpage'), itemsContainer: registry.get('gallery-subpage-container')});
        this.registry = registry;
        this.bus = bus;
        this.items = new Map();
        this.empty = this.pageContainer.querySelector('[name="empty"]');

        this.createButton = registry.get('create-gallery-item-button');
        this.createButton.onclick = () => this.bus.emit(GalleryEvents.Request.Create);

        this.bus.on(GalleryEvents.Update, (items) => this.galleryItemsChanged(items));
        this.bus.on(GalleryEvents.Clear, () => this.clear());
    }

    galleryItemsChanged(galleryItems) {
        this.empty.classList.toggle('hidden', galleryItems.length > 0);
        const newIds = new Set(galleryItems.map(i => i.id));
        for (const [id, item] of this.items.entries()) {
            if (!newIds.has(id)) {
                item.element.remove();
                this.items.delete(id);
            }
        }

        for (const data of galleryItems) {
            if (!this.items.has(data.id)) {
                const item = new EditableImage(this.registry.getTemplate('gallery-item-template'));
                item.previewButton = item.element.querySelector('[name="preview-button"]');
                item.previewButton.onclick = () => this.bus.emit(GalleryEvents.Request.Open, item.data.url);
                this.items.set(data.id, item);
                this.pushItemToFront(item.element);
            }

            const item = this.items.get(data.id);
            item.editClicked = () => this.bus.emit(GalleryEvents.Request.Edit, data);
            item.removeClicked = () => this.bus.emit(GalleryEvents.Request.Remove, data);
            item.update(data.image);
            item.previewButton.disabled = !data.image;
            item.removeBtn.disabled = false;
        }
    }

    clear() {
        super.clear();
        this.items.clear();
        this.empty.classList.add('hidden');
    }
};
