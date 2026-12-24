#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <windows.h>
#include "../Source/Tarento/TarentoRoute.h"
#include <cstdint>
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

struct Four { double X,Y,Z,W; };
void check(bool valid,const char* why)
{
    if(!valid)throw std::runtime_error(why);
}

int main() try
{
    Four limits{},well{};
    int boxCount,stairCount,expectedFrames,materialCount;
    std::cin >> limits.X >> limits.Y >> limits.Z >> limits.W >> well.X >> well.Y >> well.Z;
    std::cin >> boxCount >> stairCount >> expectedFrames >> materialCount;
    check(std::cin.good()&&boxCount>0&&stairCount>0,"Manifiesto no valido");
    std::vector<Four> blocks(boxCount);
    std::vector<TarentoRoute::FStair> stairs(stairCount);
    for(auto& b:blocks)std::cin>>b.X>>b.Y>>b.Z>>b.W;
    for(auto& r:stairs)std::cin>>r.Start>>r.Steps>>r.Tread>>r.Rise;
    check(!std::cin.fail(),"Datos de ruta incompletos");
    auto freeAt=[&](double x,double d){return TarentoRoute::CanStand(x,d,.258,limits,well,blocks);};
    for(int i=0;i<=100;i++){
        const double x=.4+4.18*i/100., d=1.82+4.52*i/100.;
        check(freeAt(x,1.82)&&freeAt(x,6.34)&&freeAt(.4,d)&&freeAt(4.58,d),"Paso cerrado junto al pozo");
    }
    check(!freeAt(well.X,well.Y)&&!freeAt(0,46)&&!freeAt(0,-9),"Faltan limites");
    double y=0;
    int rises=0;
    for(int j=0;j<=4520;j++){
        const double d=j/100.;
        check(freeAt(0,d),"Paso al mirador cerrado");
        const double next=TarentoRoute::Height(d,stairs);
        check(next>=y&&next<=y+.15,"Desnivel no transitable");
        if(next>y)++rises;
        y=next;
    }
    check(rises==29 && std::abs(y-3.983)<1e-5,"Peldaños incoherentes");
    std::cout<<"Win64 MSVC "<<_MSC_VER<<" | circuito del pozo y subida de "<<rises<<" escalones, "<<y<<" m: OK\n";

    std::ifstream file("Content/TarentoDatos/Calle.bin",std::ios::binary);
    file.exceptions(std::ios::badbit|std::ios::failbit);
    auto integer=[&](){int32_t v;file.read(reinterpret_cast<char*>(&v),4);return v;};
    char magic[4];file.read(magic,4);
    check(std::string(magic,4)=="TAR1","Cabecera no valida");
    const int groups=integer();
    check(groups>0&&groups<=128,"Grupos no validos");
    int body=0,triangles=0,used=0;
    for(int i=0;i<groups;i++){
        const int mat=integer(),tag=integer(),n=integer(),indices=integer();
        check(mat>=0&&mat<materialCount&&tag>=0&&tag<8,"Material o grupo incorrecto");
        check(n>0&&n<=1000000&&indices>0&&indices<=6000000&&indices%3==0,"Malla incorrecta");
        if(tag==1){check(!body,"Cuerpo duplicado");body=n;}
        used|=1<<tag;
        file.seekg(36LL*n,std::ios::cur);
        std::vector<int32_t> faces(indices);
        file.read(reinterpret_cast<char*>(faces.data()),4LL*indices);
        for(int k:faces)check(k>=0&&k<n,"Indice fuera de rango");
        triangles+=indices/3;
    }
    const int frames=integer(),verts=integer();
    check(body>0&&used==255&&frames==expectedFrames&&verts==body,"Animaciones incompatibles");
    for(int i=0;i<frames;i++){
        float p[9];file.read(reinterpret_cast<char*>(p),sizeof(p));
        for(auto c:p)check(std::isfinite(c)&&std::abs(c)<3,"Anclaje incorrecto");
        file.seekg(verts*12LL,std::ios::cur);
    }
    const auto consumed=file.tellg();file.seekg(0,std::ios::end);
    check(file.tellg()==consumed,"Tamano del binario incorrecto");
    std::cout<<groups<<" grupos, "<<triangles<<" triangulos, "<<frames<<" poses: OK\n";
    return 0;
}
catch(const std::exception& e){ std::cerr<<e.what()<<"\n";return 1; }
