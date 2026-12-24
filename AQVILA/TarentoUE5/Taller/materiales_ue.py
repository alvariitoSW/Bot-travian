"""Script para UnrealEditor-Cmd. Importa los datos de autoría y genera materiales nativos."""
import json
from pathlib import Path
import unreal as ue

CONTENT = Path(ue.Paths.convert_relative_path_to_full(ue.Paths.project_content_dir()))
DATA = CONTENT / "TarentoDatos"
BASE = "/Game/Tarento"
TOOLS = ue.AssetToolsHelpers.get_asset_tools()
ASSETS = ue.EditorAssetLibrary
MAT = ue.MaterialEditingLibrary
PROP = ue.MaterialProperty


def require(result, operation):
    if not result:
        raise RuntimeError(f"No se pudo completar {operation}")
    return result


def import_file(file, folder):
    path = f"{BASE}/{folder}"
    name = file.stem
    asset_path = f"{path}/{name}"
    if not ASSETS.does_asset_exist(asset_path):
        task = ue.AssetImportTask()
        task.set_editor_property("filename", str(file))
        task.set_editor_property("destination_path", path)
        task.set_editor_property("automated", True)
        task.set_editor_property("save", True)
        task.set_editor_property("replace_existing", False)
        TOOLS.import_asset_tasks([task])
    obj = require(ASSETS.load_asset(asset_path), asset_path)
    if folder == "Texturas":
        normal = name.endswith("_N")
        obj.set_editor_property("srgb", not normal)
        obj.set_editor_property("compression_settings", ue.TextureCompressionSettings.TC_NORMALMAP if normal else ue.TextureCompressionSettings.TC_DEFAULT)
        ASSETS.save_loaded_asset(obj, False)
    return obj


def create_material(row, textures):
    name, tex, roughness, metal = row[:4]
    emission = row[4] if len(row) == 5 else 0
    key = f"M_{name}"
    directory = f"{BASE}/Materiales"
    if ASSETS.does_asset_exist(directory + "/" + key):
        return
    mat = require(TOOLS.create_asset(key, directory, ue.Material, ue.MaterialFactoryNew()), key)
    mat.set_editor_property("two_sided", True)
    if emission:
        mat.set_editor_property("shading_model", ue.MaterialShadingModel.MSM_UNLIT)
        if name == "Cielo":
            mat.set_editor_property("is_sky", True)

    def expr(cls, x, y):
        return require(MAT.create_material_expression(mat, cls, x, y), key)

    def scalar(value, y):
        node = expr(ue.MaterialExpressionConstant, -340, y)
        node.set_editor_property("r", float(value))
        return node

    def multiply(left, right, x, y):
        product = expr(ue.MaterialExpressionMultiply, x, y)
        require(MAT.connect_material_expressions(left, "", product, "A"), key)
        require(MAT.connect_material_expressions(right, "", product, "B"), key)
        return product

    def sample(tex_id, normal=False):
        item = expr(ue.MaterialExpressionTextureSample, -1024, 420 if normal else -160)
        item.set_editor_property("texture", textures[tex_id])
        item.set_editor_property("sampler_type", ue.MaterialSamplerType.SAMPLERTYPE_NORMAL if normal else ue.MaterialSamplerType.SAMPLERTYPE_COLOR)
        return item

    color = expr(ue.MaterialExpressionVertexColor, -1024, -405)
    if tex:
        color = multiply(color, sample(tex), -680, -238)
    if emission:
        bright = multiply(color, scalar(emission, -85), -180, -240)
        require(MAT.connect_material_property(bright, "", PROP.MP_EMISSIVE_COLOR), key)
    else:
        require(MAT.connect_material_property(color, "", PROP.MP_BASE_COLOR), key)
        require(MAT.connect_material_property(scalar(roughness, 125), "", PROP.MP_ROUGHNESS), key)
        require(MAT.connect_material_property(scalar(metal, 265), "", PROP.MP_METALLIC), key)
        if tex and tex + "_N" in textures:
            require(MAT.connect_material_property(sample(tex + "_N", True), "", PROP.MP_NORMAL), key)
    MAT.recompile_material(mat)
    require(ASSETS.save_loaded_asset(mat, False), key + " al guardar")


def main():
    for folder in ["Materiales", "Texturas", "Audio"]:
        if not ASSETS.does_directory_exist(BASE + "/" + folder):
            ASSETS.make_directory(BASE + "/" + folder)
    textures = {f.stem: import_file(f, "Texturas") for f in sorted(DATA.glob("*.png"))}
    for path in sorted(DATA.glob("*.wav")):
        import_file(path, "Audio")
    manifest = json.loads((DATA / "Calle.json").read_text(encoding="utf-8"))
    for row in manifest["materials"]:
        create_material(row, textures)
    for row in manifest["materials"]:
        require(ASSETS.does_asset_exist(BASE + "/Materiales/M_" + row[0]), row[0])
    ue.log("TARENTO_LISTO")


main()
