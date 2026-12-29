import { FormModal } from './form-modal.mjs';
import { FilePicker } from '../components/file-picker.mjs';
import { ModalEvents, ProjectEvents } from '../core/events.mjs';


export class EditableFileModal extends FormModal {
    constructor({registry, bus}) {
        super({element: registry.get('editable-file-modal'), bus});
        this.picker = new FilePicker({element: this.element.querySelector('[name="file-picker"]'), registry});
        this.picker.link.onclick = event => {
            if (!this.picker.data()?.url) return;
            event.preventDefault();
            bus.emit(ModalEvents.HtmlView.Open, this.picker.data().url);
        };
        this.inputs['media-file'].required = true;
        bus.on(ModalEvents.EditableFile.Open, payload => this.open(payload));
        bus.on(ProjectEvents.Media, files => this.picker.setFiles(files.filter(file => /^(html?|svg)$/i.test(file.ext.replace(/^\./, '')))));
        this.submitClicked = data => bus.emit(ModalEvents.EditableFile.Confirmed, {...this.payload, data});
    }

    update(data) {
        this.picker.setFiles([]);
        this.picker.setFile(data.id ? data : null);
    }

    data() {
        return this.picker.data();
    }
}
