from sqlmodel import SQLModel

from .base import ModelManager

from ..exceptions import InvalidSlug
from ..models.project import ProjectUpdate, ProjectDetails, ProjectCreate, ProjectDetailsType
from ..models.common import File
from ..utils import RESERVED_PROJECT_SLUGS, raise_for_invalid_slug


PROJECT_FILES = {
    'master_plan_id': 'master_plan',
    'preview_image_id': 'preview_image',
    'catalog_preview_image_id': 'catalog_preview_image',
    'floor_plan_id': 'floor_plan',
    'live_map_id': 'live_map',
}


class ProjectManager(ModelManager):
    """ Project model manager. Override create and update methods for creating links
    to File models from an id
    """
    async def create(self, session, new_model: ProjectCreate) -> SQLModel:
        """Create the project, its main description and its file links in one transaction."""
        self.validate_slug(new_model.slug)

        files = await self._files(session, new_model)
        project = self.model.model_validate(new_model)
        project.description = ProjectDetails(type=ProjectDetailsType.DESCRIPTION)
        for relation, file in files.items():
            setattr(project, relation, file)

        await self.repo.add_and_commit(session, project)
        await self.repo.refresh(session, [project])
        return project

    async def update(self, session, update_model: ProjectUpdate) -> SQLModel:
        if update_model.slug is not None:
            self.validate_slug(update_model.slug)

        project = await self.get_by_id(session, update_model.id)
        files = await self._files(session, update_model)
        for relation, file in files.items():
            setattr(project, relation, file)

        return await self.repo.update(session=session, updatable=project, model=update_model)

    @staticmethod
    def validate_slug(slug: str) -> None:
        raise_for_invalid_slug(slug)
        if slug in RESERVED_PROJECT_SLUGS:
            raise InvalidSlug(slug=slug, public_message='This project slug is reserved by the site')

    async def _files(self, session, update_model: ProjectCreate | ProjectUpdate) -> dict[str, File | None]:
        """Resolve explicitly supplied project files before changing the project."""
        manager = ModelManager(File, self.repo)
        files = {}
        for field, relation in PROJECT_FILES.items():
            if field not in update_model.model_fields_set:
                continue

            file_id = getattr(update_model, field)
            files[relation] = await manager.get_by_id(session, file_id) if file_id is not None else None
        return files
