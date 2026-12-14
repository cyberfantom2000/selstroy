import asyncio
from os import stat_result
from stat import S_ISREG

import aiofiles
import uuid

from pathlib import Path
from .exceptions import EntityNotFound


class LocalStorage:
    """ Files local storage"""
    def __init__(self, base_path: Path):
        """ Initializer
        :param base_path: path to save files
        """
        self.base_path = base_path
        self.base_path.mkdir(parents=True, exist_ok=True)

    async def write(self, stream, ext: str, folder: str = '') -> tuple[Path, int]:
        """ Write file to local storage
        :param stream: async file like object for reading
        :param ext: file extension
        :param folder: folder to save file
        :return: relative file path
        """
        path = self.base_path / folder
        path.mkdir(parents=True, exist_ok=True)

        name = f'{uuid.uuid4().hex}{ext}'
        dst = path / name

        size = 0
        async with aiofiles.open(dst, mode='wb') as file:
            while chunk := await stream.read(1024 * 1024):
                await file.write(chunk)
                size += len(chunk)

        return dst.relative_to(self.base_path), size

    async def read(self, rel_path: Path) -> bytes:
        """ Read file from local storage
        :param rel_path: relative file path
        :return: file content
        :raises EntityNotFound: File not found"""
        path = self.base_path / rel_path

        try:
            async with aiofiles.open(path, mode='rb') as file:
                return await file.read()
        except FileNotFoundError as error:
            raise EntityNotFound(f'File not found: {path}', public_message='File not found') from error

    async def delete(self, rel_path: Path) -> None:
        """ Delete file from local storage
        :param rel_path: relative file path
        """
        path = self.base_path / rel_path
        if path.exists():
            path.unlink()

    async def file_info(self, rel_path: str | Path) -> tuple[Path, stat_result]:
        """Return a regular file's path and metadata before starting a download."""
        path = self.base_path / rel_path
        try:
            file_stat = await asyncio.to_thread(path.stat)
        except FileNotFoundError as error:
            raise EntityNotFound(f'File not found: {path}', public_message='File not found') from error

        if not S_ISREG(file_stat.st_mode):
            raise OSError(f'Not a regular file: {path}')
        return path, file_stat
