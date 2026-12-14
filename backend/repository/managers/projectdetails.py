from .base import ModelManager

from ..exceptions import EntityNotFound
from ..models.project import ProjectDetails, ProjectDetailsUpdate, ProjectDetailsCreate, ProjectDetailsType
from ..models.common import File


class ProjectDetailsManager(ModelManager):
    """ ProjectDetails model manager. Override create and update methods for creating links
    to File models from an id
    """
    async def create(self, session, new_model: ProjectDetailsCreate):
        detail = ProjectDetails.model_validate(new_model, update={'type': ProjectDetailsType.DETAIL})
        if new_model.images_ids:
            detail.images = await self._images(session, new_model.images_ids)

        await self.repo.add_and_commit(session, detail)
        await self.repo.refresh(session, [detail])
        return detail

    async def update(self, session, update_model: ProjectDetailsUpdate):
        detail = await self.get_by_id(session, update_model.id)
        if update_model.images_ids is not None:
            detail.images = await self._images(session, update_model.images_ids)

        return await self.repo.update(session=session, updatable=detail, model=update_model)

    async def _images(self, session, images_ids: list) -> list[File]:
        """Resolve the selected files before changing the description."""
        if not images_ids:
            return []

        manager = ModelManager(File, self.repo)
        images = await manager.get(session=session, filters={'id': images_ids})
        if len(images) != len(set(images_ids)):
            raise EntityNotFound(File)
        return images
