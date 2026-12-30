import { ProjectEvents, SearchEvents } from "../../core/events.mjs";
import { ImageCarousel } from "../../components/carousel.mjs";
import { ApartmentsContainer } from "../../projects/apartments-container.mjs";
import { ProjectDescription } from "./project-description.mjs";
import { ProjectToggledImages } from "./project-toggled-images.mjs";


export class Project {
    constructor({bus, registry, slug}) {
        this.bus = bus;
        this.registry = registry;
        this.slug = slug;
        this.id = null;
        this.initialResultApplied = false;

        this.title = registry.get('project-title');

        const carousel = registry.get('project-carousel');
        this.slides = new ImageCarousel({
            container: carousel,
            registry: registry,
            bus: bus,
            enlarge: true,
        });
        this.expandSlides = registry.getTemplate('expand-image-button-template');
        this.expandSlides.classList.add('hidden');
        this.expandSlides.onclick = () => {
            if (this.slides.activeSlideIndex !== null)
                this.slides.sendOpenRequest(this.slides.activeSlideIndex);
        };
        carousel.appendChild(this.expandSlides);

        this.mainDescription = new ProjectDescription({registry: registry});
        registry.get('project-description-container').appendChild(this.mainDescription.element);

        this.toggledImages = new ProjectToggledImages({
            container: registry.get('project-toggled-images-container'),
            registry: registry,
            bus: bus
        });

        this.details = registry.get('project-details');
        this.detailsContainer = registry.get('project-details-container');
        this.detailsScrollFrame = 0;
        const detailsButton = this.details.querySelector('summary');
        detailsButton.addEventListener('click', () => this.preserveDetailsScroll(detailsButton));

        this.apartmentsTitle = registry.get('apartments-title');
        const searchStatus = registry.get('apartments-search-status');
        this.bus.on(SearchEvents.Loading, loading => {
            searchStatus.textContent = loading ? 'Выполняется поиск квартир' : '';
        });
        this.filter = registry.get('apartments-filter-container');
        this.apartments = new ApartmentsContainer({
            container: registry.get('apartments-container'),
            registry: registry
        });

        this.bus.on(ProjectEvents.Update, (projects) => {
            const index = projects.findIndex(el => el.slug === this.slug);
            if (index !== -1)
                this.update(projects[index]);
        });

        this.bus.on(SearchEvents.Result, (projectId, apartments) => {
            if (projectId !== this.id || this.initialResultApplied)
                return;

            this.initialResultApplied = true;
            const hasApartments = apartments.some(apartment => apartment.floors.length > 0);
            this.filter.classList.toggle('hidden', !hasApartments);
            this.apartmentsTitle.textContent = hasApartments ? 'Выберите квартиру' : 'Распродано';
            this.apartments.update(apartments);

            if (window.location.hash === '#apartments-section')
                this.scrollToApartments('instant');
        });

        this.bus.on(SearchEvents.Apply, (projectId, apartments) => {
            if (projectId !== this.id)
                return;

            this.apartments.update(apartments);
            this.scrollToApartments();
        });
    }

    scrollToApartments(behavior = 'smooth') {
        document.getElementById('apartments-section')?.scrollIntoView({behavior: behavior, block: 'start'});
    }

    preserveDetailsScroll(button) {
        const root = document.documentElement;
        const isClosing = this.details.open;
        const buttonTop = button.getBoundingClientRect().top;
        const transitionDuration = getComputedStyle(this.details, '::details-content').transitionDuration;
        const durationMs = (Number.parseFloat(transitionDuration) || 0) * 1000;
        let endTime;

        root.classList.add('project-details-toggling');
        cancelAnimationFrame(this.detailsScrollFrame);

        const followButton = (timestamp) => {
            endTime ??= timestamp + durationMs;
            if (isClosing) {
                const offset = button.getBoundingClientRect().top - buttonTop;
                if (offset)
                    window.scrollBy({top: offset, behavior: 'instant'});
            }

            if (timestamp < endTime)
                this.detailsScrollFrame = requestAnimationFrame(followButton);
            else
                root.classList.remove('project-details-toggling');
        };

        this.detailsScrollFrame = requestAnimationFrame(followButton);
    }

    update(project) {
        this.id = project.id;

        this.title.textContent = project.title ?? '';

        const images = project.description?.images ?? [];
        this.slides.clear();
        this.slides.append(images.map(el => ({url: el.url})));
        this.slides.play(20);
        this.expandSlides.classList.toggle('hidden', images.length === 0);

        this.mainDescription.update({
            title: project.description?.title,
            text: project.description?.text,
            images: []
        });

        this.toggledImages.update(project);

        this.updateDetails(project.details ?? []);
    }

    updateDetails(details) {
        this.detailsContainer.replaceChildren();

        for (const detail of details) {
            const description = new ProjectDescription({registry: this.registry, bus: this.bus, enlarge: true});
            description.update({
                title: detail.title,
                text: detail.text,
                images: detail.images ?? []
            });
            this.detailsContainer.appendChild(description.element);
        }

        const hasDetails = details.length > 0;
        this.details.classList.toggle('hidden', !hasDetails);
        if (!hasDetails)
            this.details.open = false;
    }
}
