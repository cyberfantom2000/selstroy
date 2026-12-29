import { PreviewModal } from "./preview-modal.mjs";
import { ModalEvents } from "../core/events.mjs";
import { onFrameLoad } from '../utils/iframe.mjs';


export class HtmlViewModal extends PreviewModal {
    constructor({registry, bus}) {
        super(registry.get('html-view-modal'));
        this.bus = bus;
        this.preview = this.element.querySelector('iframe');
        onFrameLoad(this.preview, doc => doc.addEventListener('keydown', this.escapeHandler));

        this.bus.on(ModalEvents.HtmlView.Open, (url) => {
            this.update(url);
            this.show();
        });

        this.rejectClicked = () => this.bus.emit(ModalEvents.HtmlView.Rejected);
    }

    update(url) {
        this.preview.src = url ?? 'about:blank';
    }

    hide() {
        this.update(null);
        super.hide();
    }
}
