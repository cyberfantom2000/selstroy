import { ProjectItem } from "./item.mjs";
import { ApartmentsContainer } from "./apartments-container.mjs";
import { bindPressFeedback } from "../components/press-feedback.mjs";


const INITIAL_APARTMENT_COUNT = 3;


export class ProjectGroup {
    constructor({registry, bus}) {
        this.element = registry.getTemplate('project-group-template');
        this.moreButton = this.element.querySelector('[name="more-button"]');
        this.apartments = [];
        this.expanded = false;

        this.project = new ProjectItem(registry);
        this.apartmentCards = this.element.querySelector('[name="apartments-container"]');
        this.apartsContainer = new ApartmentsContainer({container: this.apartmentCards, registry});
        
        this.element.querySelector('[name="project-container"]').appendChild(this.project.element);

        bindPressFeedback(this.moreButton);
        this.moreButton.onclick = () => this.showMoreApartments();
    }

    updateProject(data) {
        this.project.update(data);
    }

    updateApartments(apartments) {
        apartments.sort((a, b) => {
            const aEmpty = a.floors.length === 0;
            const bEmpty = b.floors.length === 0;

            return aEmpty - bEmpty;
        });

        this.apartments = apartments;

        this.renderApartments();
    }

    renderApartments() {
        const visible = this.expanded ? this.apartments : this.apartments.slice(0, INITIAL_APARTMENT_COUNT);
        const remaining = this.apartments.length - visible.length;

        this.apartsContainer.update(visible);
        this.moreButton.classList.toggle('hidden', remaining === 0);
        if (remaining > 0)
            this.moreButton.textContent = `Показать ещё ${remaining}`;
    }

    showMoreApartments() {
        const firstNewIndex = this.apartmentCards.children.length;
        const scrollTop = window.scrollY;

        this.expanded = true;
        this.renderApartments();
        this.apartmentCards.children[firstNewIndex]?.focus({preventScroll: true});
        window.scrollTo({top: scrollTop, behavior: 'instant'});
    }
}
