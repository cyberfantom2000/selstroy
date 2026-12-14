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

        apartment = self.model.model_validate(new_model)
        if new_model.pdf_id is not None:
            apartment.pdf = await ModelManager(File, self.repo).get_by_id(session, new_model.pdf_id)

        await self.repo.add_and_commit(session, apartment)
        await self.repo.refresh(session, [apartment])
        return apartment

    async def update(self, session, update_model: ApartmentUpdate):
        if update_model.slug is not None:
            raise_for_invalid_slug(update_model.slug)

        apartment = await self.get_by_id(session, update_model.id)
        if 'pdf_id' in update_model.model_fields_set:
            file_id = update_model.pdf_id
            apartment.pdf = await ModelManager(File, self.repo).get_by_id(session, file_id) if file_id is not None else None

        return await self.repo.update(session=session, updatable=apartment, model=update_model)
