import { FormModal } from './form-modal.mjs';
import { ImagePicker } from '../components/image-picker.mjs';
import { ModalEvents, ProjectEvents } from '../core/events.mjs';


export class ProjectImageModal extends FormModal {
    constructor({registry, bus}) {
        super({element: registry.get('project-image-modal'), bus});
        this.picker = new ImagePicker({element: this.element.querySelector('[name="photo-picker"]'), registry, bus});
        bus.on(ModalEvents.ProjectImage.Open, payload => this.open(payload));
        bus.on(ProjectEvents.Images, images => this.picker.setLibrary(images));
        this.submitClicked = data => bus.emit(ModalEvents.EditableFile.Confirmed, {...this.payload, data});
    }

    update(data) {
        this.picker.setImage(data.id ? data : null);
        this.picker.setLibrary(null);
    }

    validate() {
        return this.picker.validate();
    }

    data() {
        return this.picker.data();
    }
}
