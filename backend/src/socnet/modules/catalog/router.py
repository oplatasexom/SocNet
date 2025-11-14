from fastapi import APIRouter

from socnet.db.session import SessionDep
from socnet.modules.catalog import service
from socnet.modules.catalog.schemas import CategoryOut

router = APIRouter(tags=["catalog"])


@router.get(
    "/categories",
    operation_id="listCategories",
    response_model=list[CategoryOut],
    response_model_exclude_none=True,
)
async def list_categories(session: SessionDep) -> list[CategoryOut]:
    return await service.list_category_tree(session)
