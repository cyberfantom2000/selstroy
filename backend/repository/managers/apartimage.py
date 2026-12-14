from .base import ModelManager

from ..models.apartment import ApartImageUpdate, ApartImageCreate
from ..models.common import File


class ApartImageManager(ModelManager):
    """ ApartImage model manager. Override create and update methods for creating links
    to File models from an id
    """
    async def create(self, session, new_model: ApartImageCreate):
        image = self.model.model_validate(new_model)
        await self._set_files(session=session, image=image, data=new_model)
        await self.repo.add_and_commit(session, image)
        await self.repo.refresh(session, [image])
        return image

    async def update(self, session, update_model: ApartImageUpdate):
        image = await self.get_by_id(session, update_model.id)
        await self._set_files(session=session, image=image, data=update_model)
        return await self.repo.update(session=session, updatable=image, model=update_model)

    async def _set_files(self, session, image, data: ApartImageCreate | ApartImageUpdate) -> None:
        """Resolve and assign supplied file links within the image update."""
        manager = ModelManager(File, self.repo)
        new_image = await manager.get_by_id(session, data.image_id) if data.image_id is not None else None
        icon = await manager.get_by_id(session, data.category_icon_id) if data.category_icon_id is not None else None
        if new_image is not None:
            image.image = new_image
        if icon is not None:
            image.category_icon = icon
