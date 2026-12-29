import { FormModal } from './form-modal.mjs';
import { ImagePicker } from '../components/image-picker.mjs';
import { GalleryEvents, ModalEvents } from '../core/events.mjs';


export class GalleryItemModal extends FormModal {
    constructor({registry, bus}) {
        super({element: registry.get('gallery-item-modal'), bus});
        this.identifier = this.element.querySelector('[name="identifier"]');
        this.picker = new ImagePicker({element: this.element.querySelector('[name="photo-picker"]'), registry, bus});

        bus.on(ModalEvents.GalleryItem.Open, payload => this.open(payload));
        bus.on(GalleryEvents.Images, images => this.picker.setLibrary(images));
        this.submitClicked = data => bus.emit(ModalEvents.GalleryItem.Confirmed, data);
        this.rejectClicked = () => bus.emit(ModalEvents.GalleryItem.Rejected);
    }

    update(data) {
        this.identifier.classList.toggle('hidden', !data.id);
        this.identifier.querySelector('span').textContent = data.id ?? '';
        this.picker.setImage(data.image ?? null);
        this.picker.setLibrary(null);
    }

    data() {
        return {...this.payload.data, image: this.picker.data()};
    }

    validate() {
        return this.picker.validate();
    }
}
