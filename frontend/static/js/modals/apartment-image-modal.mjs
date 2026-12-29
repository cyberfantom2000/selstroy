import { FormModal } from './form-modal.mjs';
import { ImagePicker } from '../components/image-picker.mjs';
import { ModalEvents, ApartmentEvents } from '../core/events.mjs';


export class ApartmentImageModal extends FormModal {
    constructor({registry, bus}) {
        super({element: registry.get('apartment-image-modal'), bus});
        this.picker = new ImagePicker({element: this.element.querySelector('[name="photo-picker"]'), registry, bus});
        bus.on(ModalEvents.ApartmentImage.Open, payload => this.open(payload));
        bus.on(ApartmentEvents.Images, images => this.picker.setLibrary(images));
        this.submitClicked = data => bus.emit(ModalEvents.ApartmentImage.Confirmed, data);
    }

    update(data) {
        this.inputs.category.value = data.category ?? '';
        this.inputs.order.value = data.order ?? 0;
        this.picker.setImage(data.imageId ? {id: data.imageId, url: data.url} : null);
        this.picker.setLibrary(null);
    }

    validate() {
        const imageValid = this.picker.validate();
        return super.validate() && imageValid;
    }

    data() {
        const data = {
            apartmentId: this.payload.data.apartmentId,
            imageId: this.picker.data().id,
            category: this.inputs.category.value.trim(),
            order: this.inputs.order.valueAsNumber,
        };
        if (this.payload.data.id)
            data.id = this.payload.data.id;

        return data;
    }
}
