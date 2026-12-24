#pragma once
#include <cmath>

namespace TarentoRoute
{
    struct FStair { double Start, Steps, Tread, Rise; };

    template<class Vector4, class Vector3, class Obstacles>
    bool CanStand(double X, double D, double Radius, const Vector4& Bounds, const Vector3& Well, const Obstacles& Blocks)
    {
        if(X<Bounds.X+Radius||X>Bounds.Y-Radius||D<Bounds.Z+Radius||D>Bounds.W-Radius)return false;
        if(std::hypot(X-Well.X,D-Well.Y)<=Well.Z+Radius)return false;
        for(const auto& B:Blocks)if(std::abs(X-B.X)<B.Z+Radius&&std::abs(D-B.Y)<B.W+Radius)return false;
        return true;
    }

    template<class Rows>
    double Height(double D, const Rows& Stairs)
    {
        double H=0;
        for(const auto& Row:Stairs)
        {
            const double Steps=std::floor((D-Row.Start)/Row.Tread)+1.;
            if(Steps>0.)H+=(Steps<Row.Steps?Steps:Row.Steps)*Row.Rise;
        }
        return H;
    }
}
