from .base import ModelManager

from ..models.promotion import PromotionCreate, PromotionUpdate
from ..models.common import File


class PromotionManager(ModelManager):
    """ Promotion model manager. Override create and update methods for creating links
    to File models from an id
    """
    async def create(self, session, new_model: PromotionCreate):
        promotion = self.model.model_validate(new_model)
        if new_model.image_id is not None:
            promotion.image = await ModelManager(File, self.repo).get_by_id(session, new_model.image_id)

        await self.repo.add_and_commit(session, promotion)
        await self.repo.refresh(session, [promotion])
        return promotion

    async def update(self, session, update_model: PromotionUpdate):
        promotion = await self.get_by_id(session, update_model.id)
        if update_model.image_id is not None:
            promotion.image = await ModelManager(File, self.repo).get_by_id(session, update_model.image_id)

        return await self.repo.update(session=session, updatable=promotion, model=update_model)
