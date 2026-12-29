import { FormModal } from './form-modal.mjs';
import { ModalEvents, PromoEvents } from '../core/events.mjs';
import { ImagePicker } from '../components/image-picker.mjs';


export class PromoModal extends FormModal {
    constructor({registry, bus}) {
        super({element: registry.get('promo-modal'), bus});
        this.identifier = this.element.querySelector('[name="identifier"]');
        this.picker = new ImagePicker({element: this.element.querySelector('[name="photo-picker"]'), registry, bus});

        bus.on(ModalEvents.Promo.Open, payload => this.open(payload));
        bus.on(PromoEvents.Images, images => this.picker.setLibrary(images));
        this.submitClicked = data => bus.emit(ModalEvents.Promo.Confirmed, data);
        this.rejectClicked = () => bus.emit(ModalEvents.Promo.Rejected);
    }

    update(data) {
        this.identifier.classList.toggle('hidden', !data.id);
        this.identifier.querySelector('span').textContent = data.id ?? '';
        this.inputs['is-draft-input'].checked = data.isDraft ?? true;
        this.inputs['description-input'].value = data.text ?? '';
        this.picker.setImage(data.imageId ? {id: data.imageId, url: data.imageUrl} : null);
        this.picker.setLibrary(null);
    }

    data() {
        const result = {
            isDraft: this.inputs['is-draft-input'].checked,
            imageId: this.picker.data()?.id ?? '',
            text: this.inputs['description-input'].value,
        };
        if (this.payload.data.id)
            result.id = this.payload.data.id;

        return result;
    }

    validate() {
        const imageValid = this.picker.validate();
        return super.validate() && imageValid;
    }
}
