from uuid import UUID
from sqlalchemy import update
from sqlmodel import select
from sqlmodel import SQLModel

from ..models.auth import RefreshToken
from ..models.common.user import User
from .base import ModelManager


class AuthModelManager:
    """ Class for work with AsyncRepository """
    def __init__(self, repo):
        """
        Initializer
        :param repo: AsyncRepository object
        """
        self.user_manager = ModelManager(User, repo)
        self.token_manager = ModelManager(RefreshToken, repo)

    async def get_user(self, session, uid: UUID = None, login: str = None) -> SQLModel | None:
        """ Get user by UID or login. If uid != None try return record by id otherwise try return model by login
        :param session: opened database session
        :param uid: user ID
        :param login: user login
        :return founded User or None
        """
        filters = {'id': uid} if uid else {'login': login}
        items = await self.user_manager.get(session=session, filters=filters)
        return items[0] if items else None

    async def create_user(self, session, new_user: User) -> SQLModel:
        """ Create new user and return it
        :param session: opened database session
        :param new_user: user to create
        :return created User
        """
        return await self.user_manager.create(session=session, new_model=new_user)

    async def get_token(self, session, token: str) -> SQLModel | None:
        """ Get token record by token string
        :param session: opened database session
        :param token: token string
        :return found RefreshToken or None
        """
        items = await self.token_manager.get(session=session, filters={'token': token})
        return items[0] if items else None

    async def get_token_for_update(self, session, token: str) -> SQLModel | None:
        """Load a refresh token and its user under the caller's transaction.
        Lock the user before the token to serialize rotation and revocation for that user.

        :param session: Open database session with an active transaction
        :param token: Refresh token to look up
        :return: The refresh token with its user loaded, or None if no token was found
        """
        lock_user = select(User.id).join(RefreshToken).where(RefreshToken.token == token).with_for_update(of=User)
        if (await session.exec(lock_user)).first() is None:
            return None

        items = await self.token_manager.get_for_update(session=session, filters={'token': token}, relationships=[RefreshToken.user])
        return items[0] if items else None

    async def revoke_user_tokens(self, session, user_id: UUID) -> None:
        """Mark all refresh tokens for the user as revoked within the caller's transaction.

        :param session: Open database session holding the user's lock
        :param user_id: ID of the user whose refresh tokens are being revoked
        """
        statement = update(RefreshToken).where(RefreshToken.user_id == user_id, RefreshToken.revoked.is_(False))
        await session.exec(statement.values(revoked=True))

    async def create_token(self, session, token: RefreshToken) -> None:
        """Persist the token and flush it within the caller's transaction.

        :param session: Open database session with an active transaction
        :param token: Refresh token to persist
        """
        session.add(token)
        await session.flush()

    async def update_token(self, session, token: RefreshToken) -> SQLModel:
        """ Update existing RefreshToken
         :param session: opened database session
         :param token: token to update
         :return updated token
         """
        return await self.token_manager.update(session=session, update_model=token)
