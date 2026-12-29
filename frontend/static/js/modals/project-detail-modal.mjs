import { FormModal } from './form-modal.mjs';
import { ImageListPicker } from '../components/image-list-picker.mjs';
import { ModalEvents, ProjectEvents } from '../core/events.mjs';


export class ProjectDetailModal extends FormModal {
    constructor({registry, bus}) {
        super({element: registry.get('project-detail-modal'), bus});
        this.photos = new ImageListPicker({element: this.element.querySelector('[name="photo-picker"]'), registry, bus});
        bus.on(ModalEvents.ProjectDetail.Open, payload => this.open(payload));
        bus.on(ProjectEvents.Images, images => this.photos.setLibrary(images));
        this.submitClicked = data => bus.emit(ModalEvents.ProjectDetail.Confirmed, data);
    }

    update(data) {
        this.inputs.title.value = data.title ?? '';
        this.inputs.text.value = data.text ?? '';
        this.photos.setImages(data.images ?? []);
        this.photos.setLibrary(null);
    }

    data() {
        return {
            ...this.payload.data,
            title: this.inputs.title.value.trim(),
            text: this.inputs.text.value,
            images: [...this.photos.images],
        };
    }
}
