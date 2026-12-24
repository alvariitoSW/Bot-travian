using UnrealBuildTool;
public class Tarento : ModuleRules
{
    public Tarento(ReadOnlyTargetRules Target) : base(Target)
    {
        // Dos ficheros de implementación. Evitamos el pico de RAM de la cabecera compartida.
        PCHUsage = PCHUsageMode.NoPCHs;
        PublicDependencyModuleNames.AddRange(new[] { "Core", "CoreUObject", "Engine", "InputCore", "ProceduralMeshComponent", "Json" });
    }
}
