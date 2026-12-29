from sqlmodel import select

from .base import ModelManager
from ..exceptions import EntityNotFound
from ..models.common import File
from ..models.news import NewsPost, NewsPostImageLink, NewsPostCreate, NewsPostUpdate


class NewsPostManager(ModelManager):
    def __init__(self, repo):
        super().__init__(NewsPost, repo)

    async def get(self, *args, session, filters=None, limit=None, offset=None, fields=None, order_by=()):
        filters = self._drop_extra_filters(filters)
        self._transform_id_filters(filters)
        attributes = [getattr(self.model, field) for field in fields] if fields else [self.model]
        conditions = self.repo._to_model_conditions(self.model, filters)
        ordering = order_by or (NewsPost.created_at.desc(), NewsPost.id.desc())
        statement = select(*attributes).where(*conditions).order_by(*ordering)

        if limit is not None:
            statement = statement.limit(limit)

        if offset is not None:
            statement = statement.offset(offset)

        result = list(await session.exec(statement))
        return self._zip_query_result(fields, result) if fields else result

    async def create(self, session, new_model: NewsPostCreate):
        images = await self._images(session, new_model.images_ids)
        item = NewsPost(**new_model.model_dump(exclude={'images_ids'}))
        item.image_links = self._image_links(images)
        await self.repo.add_and_commit(session, item)
        await self.repo.refresh(session, [item])
        return item

    async def update(self, session, update_model: NewsPostUpdate):
        item = await self.get_by_id(session, update_model.id)
        data = update_model.model_dump(exclude_unset=True, exclude={'id'})
        images_ids = data.pop('images_ids', None)
        images = await self._images(session, images_ids) if images_ids is not None else None

        for field, value in data.items():
            setattr(item, field, value)

        if images is not None:
            item.image_links.clear()
            # Delete old positions before inserting the reordered links.
            await session.flush()
            item.image_links.extend(self._image_links(images))

        await self.repo.add_and_commit(session, item)
        await self.repo.refresh(session, [item])
        return item

    async def _images(self, session, images_ids):
        images = []
        if images_ids:
            files = await ModelManager(File, self.repo).get(session=session, filters={'id': images_ids})
            by_id = {file.id: file for file in files}
            if len(by_id) != len(images_ids):
                raise EntityNotFound(File)

            images = [by_id[image_id] for image_id in images_ids]
        return images

    @staticmethod
    def _image_links(images):
        return [NewsPostImageLink(image_id=image.id, image=image, position=position)
                for position, image in enumerate(images)]
