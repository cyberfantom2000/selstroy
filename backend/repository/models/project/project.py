""" A Project represents. Basic model for building a project page """

from uuid import UUID, uuid4
from pydantic import StrictInt
from sqlmodel import SQLModel, Field, Relationship
from sqlalchemy import and_

from .details import ProjectDetails, ProjectDetailsPublic, ProjectDetailsType
from ..apartment.apartment import Apartment, ApartmentPublic
from ..common import File, FilePublic


class ProjectMasterPlanLink(SQLModel, table=True):
    project_id: UUID | None = Field(default=None, foreign_key='project.id', primary_key=True, ondelete='CASCADE')
    master_plan_id: UUID | None = Field(default=None, foreign_key='file.id', primary_key=True, ondelete='CASCADE')


class ProjectPreviewImageLink(SQLModel, table=True):
    project_id: UUID | None = Field(default=None, foreign_key='project.id', primary_key=True, ondelete='CASCADE')
    image_id: UUID | None = Field(default=None, foreign_key='file.id', primary_key=True, ondelete='CASCADE')


class ProjectCatalogPreviewImageLink(SQLModel, table=True):
    project_id: UUID = Field(foreign_key='project.id', primary_key=True, ondelete='CASCADE')
    image_id: UUID = Field(foreign_key='file.id', ondelete='CASCADE')


class ProjectFloorPlanLink(SQLModel, table=True):
    project_id: UUID | None = Field(default=None, foreign_key='project.id', primary_key=True, ondelete='CASCADE')
    floor_plan_id: UUID | None = Field(default=None, foreign_key='file.id', primary_key=True, ondelete='CASCADE')


class ProjectLiveMapLink(SQLModel, table=True):
    project_id: UUID | None = Field(default=None, foreign_key='project.id', primary_key=True, ondelete='CASCADE')
    live_map_id: UUID | None = Field(default=None, foreign_key='file.id', primary_key=True, ondelete='CASCADE')


class ProjectBase(SQLModel):
    id: UUID | None = Field(default_factory=uuid4, primary_key=True)
    title: str
    tags: str | None = Field(default=None)
    square_max: float
    square_min: float
    release_date: str
    is_draft: bool
    slug: str = Field(unique=True, index=True)
    sale_status: str | None = Field(default=None)
    position: StrictInt = Field(default=1, ge=-2_147_483_648, le=2_147_483_647,
                                sa_column_kwargs={'server_default': '1'})


class Project(ProjectBase, table=True):
    description: ProjectDetails | None = Relationship(back_populates=None,
                                                      cascade_delete=True,
                                                      sa_relationship_kwargs={
                                                          'primaryjoin': lambda: and_(
                                                              Project.id == ProjectDetails.project_id,
                                                              ProjectDetails.type == ProjectDetailsType.DESCRIPTION
                                                          ),
                                                          'lazy': 'selectin',
                                                          'uselist': False,
                                                          'overlaps': 'details,project'
                                                      })
    details: list[ProjectDetails] = Relationship(back_populates=None,
                                                 cascade_delete=True,
                                                 sa_relationship_kwargs={
                                                     'primaryjoin': lambda: and_(
                                                         Project.id == ProjectDetails.project_id,
                                                         ProjectDetails.type == ProjectDetailsType.DETAIL
                                                     ),
                                                     'lazy': 'selectin',
                                                     'overlaps': 'description,project'
                                                 })
    master_plan: File | None = Relationship(back_populates=None, link_model=ProjectMasterPlanLink, sa_relationship_kwargs={'lazy': 'selectin'})
    floor_plan: File | None = Relationship(back_populates=None, link_model=ProjectFloorPlanLink, sa_relationship_kwargs={'lazy': 'selectin'})
    live_map: File | None = Relationship(back_populates=None, link_model=ProjectLiveMapLink, sa_relationship_kwargs={'lazy': 'selectin'})
    apartments: list[Apartment] = Relationship(back_populates='project', cascade_delete=True, sa_relationship_kwargs={'lazy': 'selectin'})
    preview_image: File | None = Relationship(back_populates=None, link_model=ProjectPreviewImageLink, sa_relationship_kwargs={'lazy': 'selectin'})
    catalog_preview_image: File | None = Relationship(
        link_model=ProjectCatalogPreviewImageLink,
        sa_relationship_kwargs={'lazy': 'selectin'},
    )


class ProjectPublic(ProjectBase):
    id: UUID
    description: ProjectDetailsPublic | None
    master_plan: FilePublic | None
    floor_plan: FilePublic | None
    live_map: FilePublic | None
    details: list[ProjectDetailsPublic]
    apartments: list[ApartmentPublic]
    preview_image: FilePublic | None
    catalog_preview_image: FilePublic | None


class ProjectCreate(ProjectBase):
    master_plan_id: UUID | None = None
    floor_plan_id: UUID | None = None
    live_map_id: UUID | None = None
    preview_image_id: UUID | None = None
    catalog_preview_image_id: UUID | None = None


class ProjectUpdate(ProjectBase):
    id: UUID
    slug: str | None = None
    tags: str | None = None
    title: str | None = None
    square_max: float | None = None
    square_min: float | None = None
    release_date: str | None = None
    sale_status: str | None = None
    is_draft: bool | None = None
    master_plan_id: UUID | None = None
    floor_plan_id: UUID | None = None
    live_map_id: UUID | None = None
    preview_image_id: UUID | None = None
    catalog_preview_image_id: UUID | None = None
