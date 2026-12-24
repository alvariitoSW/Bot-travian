#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/Pawn.h"
#include "GameFramework/HUD.h"
#include "TarentoRoute.h"
#include "TarentoMode.generated.h"

class UCameraComponent;
class UProceduralMeshComponent;
class UPointLightComponent;
class UMaterialInterface;
class USoundBase;

UCLASS()
class TARENTO_API ATarentoMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    ATarentoMode();
    virtual AActor* ChoosePlayerStart_Implementation(AController* Player) override;
};

UCLASS()
class TARENTO_API ATarentoHUD : public AHUD
{
    GENERATED_BODY()
public:
    virtual void DrawHUD() override;
};

UCLASS()
class TARENTO_API ATarentoWalker : public APawn
{
    GENERATED_BODY()
public:
    ATarentoWalker();
    virtual void Tick(float DeltaSeconds) override;
    virtual void BeginPlay() override;
    FString Prompt;
    bool bReady = false;
    bool bShowHelp = true;
    float Seconds = 0.f;
private:
    // Coordenadas locales en metros. Las mallas se convierten a centímetros al leerlas.
    struct FClip { int32 Start; int32 Count; double Duration; };
    struct FPose { FVector Attach[3]; TArray<int16> Samples; };
    struct FLight { FVector Pos; FColor Color; float Power; float Range; };
    TArray<FVector4> Blocks;
    TArray<TarentoRoute::FStair> Stairs;
    TArray<FClip> Clips;
    TArray<FPose> Poses;
    TArray<FLight> Lights;
    TArray<FVector> BodyP, BodyN, RainP, RainN;
    TArray<FVector2D> BodyUV;
    TArray<FColor> BodyC;
    FVector4 Bounds = FVector4(-3.68,4.94,-8.5,45.55);
    FVector Well = FVector(2.38,4.35,1.15);
    UPROPERTY() TObjectPtr<UCameraComponent> Camera;
    UPROPERTY() TObjectPtr<UPointLightComponent> Flame;
    UPROPERTY() TObjectPtr<UProceduralMeshComponent> Rain;
    UPROPERTY() TArray<TObjectPtr<UProceduralMeshComponent>> Parts;
    UPROPERTY() TArray<TObjectPtr<UMaterialInterface>> Surfaces;
    UPROPERTY() TObjectPtr<USoundBase> Knock;
    UPROPERTY() TObjectPtr<USoundBase> StepSound;
    double Side=0, Depth=0, Level=0, Look=0, Pitch=-.048, Face=0, Distance=.957, Desired=.957;
    double Clock=0, Voice=0, StepsDelay=0;
    int32 Gait=0;
    bool bLit=true, bHeard=false;
    // Solo se activa al arrancar una partida de prueba desde la línea de comandos.
    int32 Checkpoint=-1;
    double StableSeconds=0.;
    void CheckWalk(double Dt);
    bool LoadStreet();
    void Lighting();
    void BuildRain();
    void Animate(double Dt);
    void FrameCamera();
    bool Free(double X,double D,double Radius) const;
    double Ground(double D) const;
    void RestartWalk();
};
