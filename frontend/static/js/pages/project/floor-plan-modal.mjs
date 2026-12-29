import { Modal } from "../../modals/modal.mjs";
import { ModalEvents } from "../../core/events.mjs";
import { fitFrameContent, onFrameLoad } from "../../utils/iframe.mjs";
import { resolveFloorPlanUrl, selectFloorPlanApartment } from "../../utils/floor-plan.mjs";


export class FloorPlanModal extends Modal {
    constructor({registry, bus}) {
        super(registry.get('floor-plan-modal'));
        this.bus = bus;
        this.frame = this.element.querySelector('iframe');
        this.apartmentUrl = null;
        this.projectSlug = null;

        fitFrameContent(this.frame);
        onFrameLoad(this.frame, (doc) => {
            const viewBox = doc.querySelector('svg')?.viewBox.baseVal;
            if (viewBox?.width > 0 && viewBox.height > 0) {
                const ratio = viewBox.width / viewBox.height;
                this.frame.style.aspectRatio = String(ratio);
                this.frame.style.width = `min(100%, ${100 * ratio}cqh)`;
                this.frame.style.height = 'auto';
            }

            doc.addEventListener('keydown', this.escapeHandler);
            this.bindNavigation(doc);
            if (this.apartmentUrl)
                selectFloorPlanApartment(doc, this.apartmentUrl);
        });

        this.bus.on(ModalEvents.FloorPlan.Open, ({url, projectSlug, apartmentUrl = null}) => {
            this.apartmentUrl = apartmentUrl;
            this.projectSlug = projectSlug;
            this.frame.src = url;
            this.show();
        });

        this.rejectClicked = () => this.bus.emit(ModalEvents.FloorPlan.Rejected);
    }

    bindNavigation(doc) {
        doc.addEventListener('click', (event) => {
            const target = event.target.closest?.('[id*="/"]');
            if (!target)
                return;

            const url = resolveFloorPlanUrl({path: target.id, origin: window.location.origin, projectSlug: this.projectSlug});
            if (url) {
                event.preventDefault();
                window.location.href = url;
            }
        });
    }

    show() {
        const opening = this.element.classList.contains('hidden');
        if (opening) {
            this.previousFocus = document.activeElement;
            this.wasScrollLocked = document.documentElement.classList.contains('overflow-hidden');
            document.documentElement.classList.add('overflow-hidden');
        }

        super.show();
        if (opening)
            this.closeButton.focus({preventScroll: true});
    }

    hide() {
        const wasOpen = !this.element.classList.contains('hidden');
        this.frame.src = 'about:blank';
        this.frame.style.aspectRatio = '';
        this.frame.style.width = '';
        this.frame.style.height = '';
        this.apartmentUrl = null;
        this.projectSlug = null;
        super.hide();

        if (wasOpen) {
            document.documentElement.classList.toggle('overflow-hidden', this.wasScrollLocked);
            this.previousFocus?.focus({preventScroll: true});
            this.previousFocus = null;
        }
    }
}
