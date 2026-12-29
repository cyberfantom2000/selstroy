import { ImageLibrary } from './image-library.mjs';
import { ModalEvents } from '../core/events.mjs';


export class ImageListPicker {
    constructor({element, registry, bus}) {
        this.element = element;
        this.registry = registry;
        this.bus = bus;
        this.images = [];
        this.selected = element.querySelector('[name="selected-images"]');
        this.selectedEmpty = element.querySelector('[name="selected-empty"]');

        this.library = new ImageLibrary({element: element.querySelector('[name="image-library"]'), registry});
        this.library.onselect = image => this.toggleImage(image);
    }

    setImages(images) {
        this.images = [...images];
        this.renderSelected();
    }

    setLibrary(images) {
        this.library.setImages(images);
        this.updateSelection();
    }

    toggleImage(image) {
        if (this.images.some(item => item.id === image.id))
            this.images = this.images.filter(item => item.id !== image.id);
        else
            this.images.push(image);

        this.renderSelected();
    }

    renderSelected() {
        this.selected.replaceChildren();
        this.selectedEmpty.classList.toggle('hidden', this.images.length > 0);
        this.images.forEach((image, index) => {
            const item = this.selectedItem(image, index);
            item.querySelector('[name="remove"]').onclick = () => {
                this.toggleImage(image);
                this.library.focus(image.id);
            };
            this.selected.appendChild(item);
        });
        this.updateSelection();
    }

    selectedItem(image, index) {
        const item = this.registry.getTemplate(this.selectedTemplate());
        item.querySelector('img').src = image.url;
        item.querySelector('[name="preview-button"]').onclick = () => {
            this.bus.emit(ModalEvents.ImageGallery.Open, image.url, {navigable: false});
        };
        item.querySelector('[name="position"]').textContent = `Фото ${index + 1}`;
        return item;
    }

    selectedTemplate() {
        return 'selected-image-template';
    }

    updateSelection() {
        this.library.select(this.images.map(image => image.id));
    }
}
