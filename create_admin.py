import argparse
import asyncio
import sys
from getpass import getpass
from uuid import uuid4

from sqlalchemy import URL, select, text
from sqlalchemy.ext.asyncio import create_async_engine

from backend.auth.hasher import Hasher
from backend.repository.models.common.user import Privilege, User
from common import settings


async def create_admin(login: str, password: str) -> bool:
    password_hash = await Hasher().hash(password)

    url = URL.create(
        settings.db_driver,
        username=settings.db_user,
        password=settings.db_password,
        host=settings.db_host,
        port=settings.db_port,
        database=settings.db_name,
    )

    engine = create_async_engine(url, hide_parameters=True)
    users = User.__table__

    try:
        async with engine.begin() as connection:
            # The schema predates a unique constraint on login. Serialize the check and insert.
            await connection.execute(text('LOCK TABLE "user" IN SHARE ROW EXCLUSIVE MODE'))
            exists = await connection.scalar(select(users.c.id).where(users.c.login == login).limit(1))
            if exists is not None:
                return False

            await connection.execute(users.insert().values(
                id=uuid4(), login=login, password_hash=password_hash, privilege=Privilege.admin,
            ))
            return True
    finally:
        await engine.dispose()


def main() -> int:
    parser = argparse.ArgumentParser(description='Create Selstroy admin')
    parser.add_argument('login', help='Unique login')
    parser.add_argument('--password-stdin', action='store_true', help='Reading password from stdin')
    args = parser.parse_args()

    login = args.login
    if not login or any(character.isspace() for character in login):
        parser.error('Enter login without spacing')

    if args.password_stdin:
        password = sys.stdin.readline().removesuffix('\n')
    else:
        if not sys.stdin.isatty():
            parser.error('Enter password in terminal or pass to stdin')
        password = getpass('Password: ')
        if password != getpass('Repeat password: '):
            parser.error('Passwords not equals.')

    if not password.strip() and len(password) > 8:
        parser.error('Invalid password.')

    if not asyncio.run(create_admin(login, password)):
        parser.exit(1, 'Login already in use.\n')

    print(f'Account {login} created.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
