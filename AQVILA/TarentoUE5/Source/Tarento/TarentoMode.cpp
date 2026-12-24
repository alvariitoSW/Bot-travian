#include "TarentoMode.h"
#include "Camera/CameraComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/SkyLightComponent.h"
#include "Dom/JsonObject.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/PlayerStart.h"
#include "InputCoreTypes.h"
#include "Kismet/GameplayStatics.h"
#include "Materials/MaterialInterface.h"
#include "Misc/App.h"
#include "Misc/CommandLine.h"
#include "Misc/FileHelper.h"
#include "Misc/Parse.h"
#include "Misc/Paths.h"
#include "ProceduralMeshComponent.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "Serialization/MemoryReader.h"
#include "Sound/SoundBase.h"
#include "UnrealClient.h"
#if WITH_EDITOR
#include "AssetCompilingManager.h"
#endif

namespace
{
    // Del sistema de autoría (derecha, arriba, atrás) al de UE (frente, derecha, arriba).
    FVector Basis(double X,double Y,double Z) { return FVector(-Z,X,Y); }
    FVector Loc(double X,double H,double D) { return FVector(D,X,H)*100.; }
    FVector Triple(FMemoryReader& Reader)
    {
        float X=0,Y=0,Z=0;
        Reader << X << Y << Z;
        return Basis(X,Y,Z);
    }
    template<typename Component> Component* AttachWorld(AActor* Owner)
    {
        Component* Item=NewObject<Component>(Owner);
        Item->SetupAttachment(Owner->GetRootComponent());
        Item->SetAbsolute(true,true,true);
        Item->SetMobility(EComponentMobility::Movable);
        Item->RegisterComponent();
        return Item;
    }
    double ShortAngle(double A) { return FMath::Atan2(FMath::Sin(A),FMath::Cos(A)); }
}

ATarentoMode::ATarentoMode()
{
    DefaultPawnClass=ATarentoWalker::StaticClass();
    HUDClass=ATarentoHUD::StaticClass();
    bStartPlayersAsSpectators=false;
}

AActor* ATarentoMode::ChoosePlayerStart_Implementation(AController* Player)
{
    if (AActor* Start=Super::ChoosePlayerStart_Implementation(Player)) return Start;
    // El mapa de entrada puede estar vacío en una instalación limpia del motor.
    return GetWorld()->SpawnActor<APlayerStart>(FVector::ZeroVector, FRotator::ZeroRotator);
}

ATarentoWalker::ATarentoWalker()
{
    PrimaryActorTick.bCanEverTick=true;
    SetRootComponent(CreateDefaultSubobject<USceneComponent>(TEXT("Raiz")));
    Camera=CreateDefaultSubobject<UCameraComponent>(TEXT("Hombro"));
    Camera->SetupAttachment(RootComponent);
    Camera->SetAbsolute(true,true,true);
    Camera->FieldOfView=78.05f;
    Camera->bUsePawnControlRotation=false;
    Camera->PostProcessSettings.bOverride_MotionBlurAmount=true;
    Camera->PostProcessSettings.MotionBlurAmount=0;
    Camera->PostProcessSettings.bOverride_VignetteIntensity=true;
    Camera->PostProcessSettings.VignetteIntensity=.42f;
    Camera->PostProcessSettings.bOverride_BloomIntensity=true;
    Camera->PostProcessSettings.BloomIntensity=.67f;
    Flame=CreateDefaultSubobject<UPointLightComponent>(TEXT("Lucerna"));
    Flame->SetupAttachment(RootComponent);
    Flame->SetAbsolute(true,true,true);
    Flame->SetCastShadows(false);
    Flame->SetLightColor(FLinearColor::FromSRGBColor(FColor(255,154,66)));
    Flame->SetAttenuationRadius(490.f);
    Flame->SetIntensityUnits(ELightUnits::Candelas);
    Flame->SetSourceRadius(5.f);
}

void ATarentoWalker::BeginPlay()
{
    Super::BeginPlay();
    SetActorLocationAndRotation(FVector::ZeroVector,FRotator::ZeroRotator);
    if(auto* PC=Cast<APlayerController>(GetController()))
    {
        PC->SetInputMode(FInputModeGameOnly());
        PC->bShowMouseCursor=false;
    }
    bReady=LoadStreet();
    if(!bReady)
    {
        Prompt=TEXT("Faltan datos o materiales. Ejecuta Preparar-Tarento.cmd y consulta Saved/Logs.");
        UE_LOG(LogTemp,Error,TEXT("Tarento: no se pudo abrir la calle o faltan materiales."));
        return;
    }
    Lighting();
    BuildRain();
    Knock=LoadObject<USoundBase>(nullptr,TEXT("/Game/Tarento/Audio/golpe.golpe"));
    StepSound=LoadObject<USoundBase>(nullptr,TEXT("/Game/Tarento/Audio/paso.paso"));
    RestartWalk();
    UE_LOG(LogTemp,Display,TEXT("TARENTO_LISTO materiales=%d poses=%d luces=%d"),Surfaces.Num(),Poses.Num(),Lights.Num());
#if WITH_EDITOR
    if(!GIsEditor && FParse::Param(FCommandLine::Get(),TEXT("TarentoPrueba")))
    {
        bShowHelp=false;
        Checkpoint=0;
    }
#endif
    Animate(0);
    FrameCamera();
}

bool ATarentoWalker::LoadStreet()
{
    const FString Dir=FPaths::ProjectContentDir()/TEXT("TarentoDatos");
    FString Json;
    TSharedPtr<FJsonObject> Root;
    if(!FFileHelper::LoadFileToString(Json,*(Dir/TEXT("Calle.json")))) return false;
    auto JsonReader=TJsonReaderFactory<>::Create(Json);
    if(!FJsonSerializer::Deserialize(JsonReader,Root)||!Root.IsValid()) return false;
    for(const auto& Row:Root->GetArrayField(TEXT("materials")))
    {
        const FString Id=TEXT("M_")+Row->AsArray()[0]->AsString();
        const FString Path=FString::Printf(TEXT("/Game/Tarento/Materiales/%s.%s"),*Id,*Id);
        auto* Material=LoadObject<UMaterialInterface>(nullptr,*Path);
        if(!Material) return false;
        Surfaces.Add(Material);
    }
    for(const auto& Row:Root->GetArrayField(TEXT("boxes")))
    {
        const auto& A=Row->AsArray();
        Blocks.Emplace(A[0]->AsNumber(),A[1]->AsNumber(),A[2]->AsNumber(),A[3]->AsNumber());
    }
    for(const auto& Row:Root->GetArrayField(TEXT("stairs")))
    {
        const auto& A=Row->AsArray();
        Stairs.Add(TarentoRoute::FStair{A[0]->AsNumber(),A[1]->AsNumber(),A[2]->AsNumber(),A[3]->AsNumber()});
    }
    const auto& W=Root->GetArrayField(TEXT("well"));
    Well=FVector(W[0]->AsNumber(),W[1]->AsNumber(),W[2]->AsNumber());
    const auto& L=Root->GetArrayField(TEXT("limits"));
    Bounds=FVector4(L[0]->AsNumber(),L[1]->AsNumber(),L[2]->AsNumber(),L[3]->AsNumber());
    for(const auto& Row:Root->GetArrayField(TEXT("lights")))
    {
        const auto& A=Row->AsArray();
        const uint32 C=uint32(A[5]->AsNumber());
        Lights.Add(FLight{Loc(A[0]->AsNumber(),A[1]->AsNumber(),A[2]->AsNumber()),FColor(uint8(C>>16),uint8(C>>8),uint8(C)),float(A[3]->AsNumber()),float(A[4]->AsNumber())});
    }
    for(const auto& Row:Root->GetArrayField(TEXT("clips")))
    {
        const auto& A=Row->AsArray();
        Clips.Add(FClip{int32(A[0]->AsNumber()),int32(A[1]->AsNumber()),A[2]->AsNumber()});
    }
    for(int32 I=0;I<8;I++)
    {
        auto* Mesh=AttachWorld<UProceduralMeshComponent>(this);
        Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Mesh->SetCastShadow(I!=6 && I!=4);
        Parts.Add(Mesh);
    }
    TArray<uint8> Bytes;
    if(!FFileHelper::LoadFileToArray(Bytes,*(Dir/TEXT("Calle.bin")))||Bytes.Num()<16||FMemory::Memcmp(Bytes.GetData(),"TAR1",4)!=0)return false;
    FMemoryReader R(Bytes);
    R.Seek(4);
    int32 Sections=0;
    R << Sections;
    if(Sections<1||Sections>128)return false;
    for(int32 I=0;I<Sections;I++)
    {
        int32 Mat=0,Tag=0,N=0,M=0;
        R << Mat << Tag << N << M;
        if(!Parts.IsValidIndex(Tag)||!Surfaces.IsValidIndex(Mat)||N<1||N>1000000||M<3||M>6000000||M%3!=0||R.Tell()+N*36LL+M*4LL>Bytes.Num())return false;
        TArray<FVector> P,Normals;
        TArray<FVector2D> UV;
        TArray<FColor> Colors;
        TArray<FProcMeshTangent> Tangs;
        TArray<int32> Indices;
        P.Reserve(N);Normals.Reserve(N);UV.Reserve(N);Colors.Reserve(N);Tangs.Reserve(N);
        for(int32 V=0;V<N;V++)
        {
            P.Add(Triple(R)*100.);
            const FVector Normal=Triple(R).GetSafeNormal();
            Normals.Add(Normal);
            float U=0,TexV=0;
            uint8 Red=0,Green=0,Blue=0,Alpha=0;
            R << U << TexV << Red << Green << Blue << Alpha;
            UV.Emplace(U,TexV);
            Colors.Add(FLinearColor::FromSRGBColor(FColor(Red,Green,Blue)).ToFColor(false));
            const FVector Axis=FMath::Abs(Normal.Y)>.95?FVector::ForwardVector:FVector::RightVector;
            Tangs.Emplace(FVector::VectorPlaneProject(Axis,Normal).GetSafeNormal(),false);
        }
        Indices.SetNumUninitialized(M);
        R.Serialize(Indices.GetData(),M*4LL);
        for(int32 Index:Indices)if(Index<0||Index>=N)return false;
        auto* Mesh=Parts[Tag].Get();
        const int32 Slot=Mesh->GetNumSections();
        Mesh->CreateMeshSection(Slot,P,Indices,Normals,UV,Colors,Tangs,false);
        Mesh->SetMaterial(Slot,Surfaces[Mat]);
        if(Tag==1){BodyP=MoveTemp(P);BodyN=MoveTemp(Normals);BodyUV=MoveTemp(UV);BodyC=MoveTemp(Colors);}
    }
    int32 Frames=0,Verts=0;
    R << Frames << Verts;
    if(Frames<1||Frames>1000||Verts!=BodyP.Num()||R.Tell()+Frames*(36LL+12LL*Verts)!=Bytes.Num())return false;
    Poses.SetNum(Frames);
    for(auto& Frame:Poses)
    {
        for(auto& Anchor:Frame.Attach) Anchor=Triple(R)*100.;
        Frame.Samples.SetNumUninitialized(Verts*6);
        R.Serialize(Frame.Samples.GetData(),Verts*12LL);
    }
    for(const auto& Clip:Clips)if(Clip.Start<0||Clip.Count<=0||Clip.Start+Clip.Count>Frames||Clip.Duration<=0)return false;
    return !R.IsError()&&R.AtEnd()&&Clips.Num()==3;
}

void ATarentoWalker::Lighting()
{
    auto* Moon=AttachWorld<UDirectionalLightComponent>(this);
    Moon->SetWorldRotation(FVector(-27,-17,-21).Rotation());
    Moon->SetIntensity(2.35f);
    Moon->SetLightColor(FLinearColor::FromSRGBColor(FColor(148,185,246)));
    Moon->SetCastShadows(false);
    auto* Fill=AttachWorld<UDirectionalLightComponent>(this);
    Fill->SetWorldRotation(FRotator(-31,20,0));
    Fill->SetLightColor(FLinearColor::FromSRGBColor(FColor(126,149,193)));
    Fill->SetIntensity(.84f);
    Fill->SetCastShadows(false);
    auto* Fog=AttachWorld<UExponentialHeightFogComponent>(this);
    Fog->SetFogDensity(.034f);
    Fog->SetFogHeightFalloff(.24f);
    Fog->SetFogInscatteringColor(FLinearColor(.043f,.089f,.164f));
    Fog->SetStartDistance(370.f);
    Fog->SetFogCutoffDistance(12500.f);
    for(const auto& Light:Lights)
    {
        auto* Source=AttachWorld<UPointLightComponent>(this);
        Source->SetWorldLocation(Light.Pos);
        Source->SetCastShadows(false);
        Source->SetIntensityUnits(ELightUnits::Candelas);
        Source->SetLightColor(FLinearColor::FromSRGBColor(Light.Color));
        Source->SetIntensity(.79f*Light.Power);
        Source->SetSourceRadius(12.f);
        Source->SetAttenuationRadius(Light.Range*100.f);
    }
}

void ATarentoWalker::BuildRain()
{
    Rain=AttachWorld<UProceduralMeshComponent>(this);
    Rain->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    Rain->SetCastShadow(false);
    TArray<int32> Idx;
    TArray<FColor> Colors;
    FRandomStream Gen(19);
    for(int I=0;I<220;I++)
    {
        const FVector A(Gen.FRandRange(-910,910),Gen.FRandRange(-670,670),Gen.FRandRange(10,980));
        RainP.Add(A);RainP.Add(A+FVector(0,Gen.FRandRange(1,2),Gen.FRandRange(8,21)));RainP.Add(A+FVector(.12,.21,0));
        for(int J=0;J<3;J++){Idx.Add(3*I+J);RainN.Add(FVector::ForwardVector);Colors.Add(FColor(26,38,53));}
    }
    Rain->CreateMeshSection(0,RainP,Idx,RainN,TArray<FVector2D>(),Colors,TArray<FProcMeshTangent>(),false);
    Rain->SetMaterial(0,Surfaces[17]);
}

bool ATarentoWalker::Free(double X,double D,double Radius) const
{
    return TarentoRoute::CanStand(X,D,Radius,Bounds,Well,Blocks);
}
double ATarentoWalker::Ground(double D) const
{
    return TarentoRoute::Height(D,Stairs);
}
void ATarentoWalker::RestartWalk()
{
    Side=Depth=Level=Look=Face=Clock=Voice=StepsDelay=0;
    Distance=Desired=.957;Pitch=-.048;Gait=0;bLit=true;bHeard=false;Prompt.Reset();
    Parts[5]->SetWorldLocation(FVector::ZeroVector);
    Parts[5]->SetVisibility(true);
}
void ATarentoWalker::FrameCamera()
{
    const double Close=FMath::Clamp((Distance-1.09)/1.46,0.,1.);
    const double Shift=.443+Close*.222;
    double X=Side,D=Depth;
    for(int32 J=1;J<=38;J++)
    {
        const double A=J/38.;
        const double XX=Side+A*(FMath::Cos(Look)*Shift-FMath::Sin(Look)*Distance);
        const double DD=Depth-A*(FMath::Sin(Look)*Shift+FMath::Cos(Look)*Distance);
        if(!Free(XX,DD,.056))break;
        X=XX; D=DD;
    }
    const double Arm=FVector2D(X-Side,D-Depth).Size();
    const double Tilt=Pitch-.136*Close;
    Camera->SetWorldLocationAndRotation(Loc(X,Level+1.355+.305*Close+Arm*(.083-Tilt*.48),D),FRotator(FMath::RadiansToDegrees(Tilt),FMath::RadiansToDegrees(Look),0));
    for(int32 J:{1,2,3,7})Parts[J]->SetVisibility(Arm>.51);
    Parts[4]->SetVisibility(Arm>.51&&bLit);
    Parts[6]->SetWorldLocation(Camera->GetComponentLocation());
}
void ATarentoWalker::Animate(double Dt)
{
    const auto& Clip=Clips[Gait];
    const double F=FMath::Fmod(Clock,Clip.Duration)*Clip.Count/Clip.Duration;
    const int32 Idx=FMath::FloorToInt(F);
    const double A=F-Idx;
    const auto& L=Poses[Clip.Start+Idx];
    const auto& R=Poses[Clip.Start+(Idx+1)%Clip.Count];
    for(int I=0;I<BodyP.Num();I++)
    {
        auto Get=[&](int K){return FMath::Lerp(double(L.Samples[6*I+K]),double(R.Samples[6*I+K]),A);};
        BodyP[I]=Basis(Get(0),Get(1),Get(2))*.01;
        BodyN[I]=Basis(Get(3),Get(4),Get(5)).GetSafeNormal();
    }
    Parts[1]->UpdateMeshSection(0,BodyP,BodyN,BodyUV,BodyC,TArray<FProcMeshTangent>());
    const FRotator Rotation(0.,FMath::RadiansToDegrees(Face),0.);
    const FVector Origin=Loc(Side,Level,Depth);
    SetActorLocation(Origin);
    Parts[1]->SetWorldLocationAndRotation(Origin,Rotation);
    for(int J:{2,3,4,7})
    {
        const int K=J==2?0:J==7?2:1;
        Parts[J]->SetWorldLocationAndRotation(Origin+Rotation.RotateVector(FMath::Lerp(L.Attach[K],R.Attach[K],A)),Rotation);
    }
    Flame->SetWorldLocation(Parts[4]->GetComponentTransform().TransformPosition(FVector(7.3,12.5,14.8)));
    Flame->SetIntensity(bLit?1.67f+.1f*FMath::Sin(Seconds*21.f)+.065f*FMath::Sin(Seconds*13.f):0.f);
    Rain->SetWorldLocation(Origin);
    for(int I=0;I<RainP.Num();I+=3)
    {
        const bool Wrap=RainP[I].Z-Dt*790<0;
        for(int J=I;J<I+3;J++)RainP[J]+=FVector(0,-85*Dt+(Wrap?107.59:0),-790*Dt+(Wrap?1000:0));
    }
    Rain->UpdateMeshSection(0,RainP,RainN,TArray<FVector2D>(),TArray<FColor>(),TArray<FProcMeshTangent>());
}

void ATarentoWalker::CheckWalk(double Dt)
{
#if WITH_EDITOR
    // Cada captura procede del propio viewport de Unreal. La prueba espera a
    // que terminen los materiales y a que se estabilicen cámara y exposición.
    if(FScreenshotRequest::IsScreenshotRequested() || FAssetCompilingManager::Get().GetNumRemainingAssets()>0)
    {
        StableSeconds=0.;
        return;
    }
    if((Checkpoint==1 && Depth<3.92) || (Checkpoint==2 && (Voice>0 || !bHeard || Depth<12.4))
        || (Checkpoint==3 && Depth<44.8))
    {
        StableSeconds=0.;
        return;
    }
    StableSeconds+=Dt;
    if(StableSeconds<(Checkpoint==0?6.0:1.55))return;
    if(Checkpoint==4)
    {
        UE_LOG(LogTemp,Display,TEXT("TARENTO_PRUEBA_OK distancia=%.2f altura=%.2f pozo=%d"),Depth,Level,int32(bHeard));
        Checkpoint=-1;
        FPlatformMisc::RequestExit(false);
        return;
    }
    static const TCHAR* Names[]={TEXT("Inicio"),TEXT("Pozo"),TEXT("Escaleras"),TEXT("Mirador")};
    const FString Capture=FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir()/FString::Printf(TEXT("Tarento-%s.png"),Names[Checkpoint]));
    UE_LOG(LogTemp,Display,TEXT("TARENTO_PASO %s d=%.2f h=%.2f"),*Capture,Depth,Level);
    if(FApp::CanEverRender())FScreenshotRequest::RequestScreenshot(Capture,false,false,false);
    ++Checkpoint;
    StableSeconds=0.;
#else
    (void)Dt;
#endif
}

void ATarentoWalker::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    auto* PC=Cast<APlayerController>(GetController());
    if(!bReady||!PC)return;
    const double Dt=FMath::Min(double(DeltaSeconds),.083);
    Seconds+=float(Dt);
    const bool Testing=Checkpoint>=0;
    const bool Advance=(Checkpoint==1&&Depth<3.92)||(Checkpoint==2&&bHeard&&Voice<=0&&Depth<12.4)||(Checkpoint==3&&Depth<44.8);
    auto Held=[PC,Testing,Advance](FKey K){return int32(Testing?Advance&&(K==EKeys::W||K==EKeys::LeftShift):PC->IsInputKeyDown(K));};
    auto Press=[this,PC,Testing](FKey K){return Testing?(K==EKeys::E&&Checkpoint==2&&!bHeard):PC->WasInputKeyJustPressed(K);};
    if(Press(EKeys::R))RestartWalk();
    if(Press(EKeys::F))bLit=!bLit;
    if(Press(EKeys::H))bShowHelp=!bShowHelp;
    float DX,DY;PC->GetInputMouseDelta(DX,DY);
    if(Testing)
    {
        DX=DY=0;
        Look=Advance?0.:(Checkpoint==1?.71:Checkpoint==3?UE_PI:0.);
        Desired=Checkpoint==0?.957:2.48;
    }
    Look+=DX*.0044+(Held(EKeys::Right)-Held(EKeys::Left))*Dt*1.82;
    Pitch=FMath::Clamp(Pitch+DY*.0036+(Held(EKeys::Up)-Held(EKeys::Down))*Dt*.94,-.85,.54);
    Desired=FMath::Clamp(Desired+.27*(int32(Press(EKeys::MouseScrollDown))-int32(Press(EKeys::MouseScrollUp))),.81,4.2);
    const int X=Held(EKeys::D)-Held(EKeys::A);
    const int D=Held(EKeys::W)-Held(EKeys::S);
    Gait=(X||D)?(Held(EKeys::LeftShift)||Held(EKeys::RightShift)?2:1):0;
    if(Gait)
    {
        const double Angle=Look+FMath::Atan2(double(X),double(D));
        Face+=ShortAngle(Angle-Face)*FMath::Min(1.,Dt*11.);
        const double Step=Dt*(Gait==2?4.1:2.08);
        const double ToX=Side+FMath::Sin(Angle)*Step;
        const double ToD=Depth+FMath::Cos(Angle)*Step;
        if(Free(ToX,Depth,.258))Side=ToX;
        if(Free(Side,ToD,.258))Depth=ToD;
        StepsDelay-=Dt;
        if(StepsDelay<=0&&StepSound){UGameplayStatics::PlaySound2D(this,StepSound,.26f);StepsDelay=Gait==2?.31:.49;}
    }
    Clock+=Dt*(Gait?1.13:1.);
    Level=FMath::Lerp(Level,Ground(Depth),1.-FMath::Exp(-Dt*17.));
    Distance=FMath::Lerp(Distance,Gait?FMath::Max(Desired,Gait==2?3.12:2.43):Desired,1.-FMath::Exp(-Dt*4.));
    const bool InReach=FVector2D(Side-Well.X,Depth-Well.Y).Size()<2.74;
    if(Press(EKeys::E)&&InReach&&!bHeard)
    {
        Voice=4.18;bHeard=true;
        if(Knock)UGameplayStatics::PlaySound2D(this,Knock,.74f);
    }
    Prompt.Reset();
    if(Voice>0)
    {
        const double Before=Voice;Voice-=Dt;
        if(Knock&&((Before>3.88&&Voice<=3.88)||(Before>3.06&&Voice<=3.06)))UGameplayStatics::PlaySound2D(this,Knock,.74f);
        Parts[5]->SetWorldLocation(FVector(0,0,-220.*FMath::Clamp((2.55-Voice)/1.39,0.,1.)));
        if(Voice<=0)Parts[5]->SetVisibility(false);
        Prompt=TEXT("«Abre, hermano. Tengo frío»");
    }
    else if(InReach&&!bHeard)Prompt=TEXT("[E] Escuchar el pozo");
    else if(Depth>42.)Prompt=TEXT("Mirador de Tarento   ·   [R] Volver al pozo");
    Animate(Dt);FrameCamera();
    if(Testing)CheckWalk(Dt);
}

void ATarentoHUD::DrawHUD()
{
    Super::DrawHUD();
    const auto* P=Cast<ATarentoWalker>(GetOwningPawn());
    if(!P||!Canvas||!GEngine)return;
    auto Label=[&](const FString& S,float Y,float Scale)
    {
        if(S.IsEmpty())return;
        float W=0,H=0;GetTextSize(S,W,H,GEngine->GetMediumFont(),Scale);
        const float X=(Canvas->SizeX-W)*.5f;
        DrawRect(FLinearColor(.005,.007,.012,.76),X-17,Y-6,W+34,H+12);
        DrawText(S,FLinearColor(1.f,.82f,.55f),X,Y,GEngine->GetMediumFont(),Scale);
    };
    if(P->Seconds<5.f&&P->bReady)Label(TEXT("TARENTO    /    EL POZO"),Canvas->SizeY*.072f,1.52f);
    Label(P->Prompt,Canvas->SizeY*.816f,1.19f);
    if(P->bShowHelp&&P->bReady)Label(TEXT("WASD  Caminar     Ratón  Mirar     Rueda  Zoom     Mayús  Correr     F  Lámpara     R  Volver     H  Ayuda"),Canvas->SizeY*.935f,.96f);
}
