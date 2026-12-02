from datetime import datetime, timezone
from uuid import UUID, uuid4

from pydantic import ConfigDict, field_validator
from sqlalchemy import Column, DateTime, UniqueConstraint, CheckConstraint, func
from sqlmodel import SQLModel, Field, Relationship

from .common import File, FilePublic


class NewsPostImageLink(SQLModel, table=True):
    __table_args__ = (
        UniqueConstraint('news_post_id', 'position'),
        CheckConstraint('position >= 0', name='news_image_position_nonnegative'),
    )

    news_post_id: UUID = Field(foreign_key='newspost.id', primary_key=True, ondelete='CASCADE')
    image_id: UUID = Field(foreign_key='file.id', primary_key=True, ondelete='CASCADE')
    position: int = Field(ge=0)
    image: File = Relationship(sa_relationship_kwargs={'lazy': 'joined'})


class NewsPostBase(SQLModel):
    title: str = Field(min_length=1)
    text: str = Field(min_length=1)
    is_draft: bool = True


class NewsPost(NewsPostBase, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        sa_column=Column(DateTime(timezone=True), nullable=False, server_default=func.now()),
    )
    image_links: list[NewsPostImageLink] = Relationship(
        cascade_delete=True,
        sa_relationship_kwargs={'lazy': 'selectin', 'order_by': NewsPostImageLink.position},
    )

    @property
    def images(self) -> list[File]:
        return [link.image for link in self.image_links]


class NewsPostPublic(NewsPostBase):
    id: UUID
    created_at: datetime
    images: list[FilePublic]


class NewsPostCreate(NewsPostBase):
    model_config = ConfigDict(extra='forbid')

    images_ids: list[UUID] = Field(default_factory=list)

    @field_validator('title', 'text')
    @classmethod
    def nonempty_text(cls, value):
        if not value.strip():
            raise ValueError('Must not be blank')
        return value

    @field_validator('images_ids')
    @classmethod
    def unique_images(cls, value):
        if len(value) != len(set(value)):
            raise ValueError('Image IDs must be unique')
        return value


class NewsPostUpdate(NewsPostCreate):
    id: UUID
    title: str = Field(default=None, min_length=1)
    text: str = Field(default=None, min_length=1)
    is_draft: bool = None
