import { ModalWithTwoButtons } from './modal.mjs';
import { ImagePicker } from '../components/image-picker.mjs';
import { ModalEvents, SiteSettingsEvents } from '../core/events.mjs';


export class SettingsImageModal extends ModalWithTwoButtons {
    constructor({registry, bus}) {
        super(registry.get('settings-image-modal'));

        this.picker = new ImagePicker({element: this.element.querySelector('[name="photo-picker"]'), registry, bus});

        bus.on(ModalEvents.SiteSettingsImage.Open, image => {
            this.picker.setImage(image);
            this.picker.setLibrary(null);

            this.show();
        });
        bus.on(SiteSettingsEvents.Images, images => this.picker.setLibrary(images));

        this.submitClicked = data => bus.emit(ModalEvents.SiteSettingsImage.Confirmed, data);
        this.rejectClicked = () => {
            this.picker.resetValidation();
            bus.emit(ModalEvents.SiteSettingsImage.Rejected);
        };
    }

    data() {
        return this.picker.data();
    }

    validate() {
        return this.picker.validate();
    }
}
