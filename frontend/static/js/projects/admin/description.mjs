export class AdminProjectParameters {
    constructor(element) {
        this.title = element.querySelector('[name="title"]');
        this.squareMin = element.querySelector('[name="square-min"]');
        this.squareMax = element.querySelector('[name="square-max"]');
        this.saleStatus = element.querySelector('[name="sale-status"]');
        this.releaseDate = element.querySelector('[name="release-date"]');
        this.slug = element.querySelector('[name="slug"]');
        this.position = element.querySelector('[name="position"]');
        this.tags = element.querySelector('[name="tags"]');
        this.editButton = element.querySelector('[name="edit-button"]');

        this.editClicked = null;
        this.editButton.onclick = () => { if (this.editClicked) this.editClicked(); };
    }

    update(data) {
        this.title.textContent = data.title ?? '';
        this.squareMin.textContent = data.squareMin ?? '';
        this.squareMax.textContent = data.squareMax ?? '';
        this.saleStatus.textContent = data.saleStatus ?? '';
        this.releaseDate.textContent = data.releaseDate ?? '';
        this.slug.textContent = data.slug ?? '';
        this.position.textContent = data.position ?? '';
        this.tags.textContent = data.tags ?? '';
    }
}
