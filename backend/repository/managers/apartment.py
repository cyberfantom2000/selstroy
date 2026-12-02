from sqlmodel import SQLModel

from .base import ModelManager

from ..models.apartment import ApartmentUpdate, ApartmentCreate
from ..models.common import File
from ..utils import raise_for_invalid_slug


class ApartmentManager(ModelManager):
    """ Apartment model manager. Override create and update methods for creating links
    to File models from an id
    """
    async def create(self, session, new_model: ApartmentCreate):
        raise_for_invalid_slug(new_model.slug)
        new_item = await super().create(session, new_model)

        if new_model.pdf_id:
            new_item = await self._update_pdf_field(session, new_item, new_model.pdf_id)

        return new_item

    async def update(self, session, update_model: ApartmentUpdate):
        if update_model.slug is not None:
            raise_for_invalid_slug(update_model.slug)

        updated_item = await super().update(session, update_model)

        if 'pdf_id' in update_model.model_fields_set:
            if update_model.pdf_id is not None:
                updated_item = await self._update_pdf_field(session, updated_item, update_model.pdf_id)
            else:
                updated_item.pdf = None
                await self.commit(session)

        return updated_item

    async def _update_pdf_field(self, session, item: SQLModel, pdf_id):
        """ Updating model links with image """
        tmp_manager = ModelManager(File, self.repo)
        item.pdf = await tmp_manager.get_by_id(session, pdf_id)
        await self.commit(session)
        return item
