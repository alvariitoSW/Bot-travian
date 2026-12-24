"""Prueba acotada para este PC. Solo controla los procesos que lanza este script."""
from pathlib import Path
import ctypes as c
from ctypes import wintypes as w
import shutil
import subprocess as sp
import os
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
ENGINE = Path(os.environ.get("UE_ROOT", r"C:\Program Files\Epic Games\UE_5.6")) / "Engine"
PROJECT = ROOT / "Tarento.uproject"
LOGS = ROOT / "Saved" / "Logs"
MB = 1024**2
api = c.WinDLL("kernel32", use_last_error=True)

class Memory(c.Structure):
    _fields_ = [("length", w.DWORD), ("load", w.DWORD)] + [(n,c.c_uint64) for n in
        ("total", "free", "commit_limit", "commit_free", "virt", "virt_free", "extra")]

class CpuLimit(c.Structure):
    _fields_ = [("flags",w.DWORD),("rate",w.DWORD)]

class ProcessEntry(c.Structure):
    _fields_ = [("size",w.DWORD),("usage",w.DWORD),("pid",w.DWORD),
                ("heap",c.c_size_t),("module",w.DWORD),("threads",w.DWORD),
                ("parent",w.DWORD),("priority",w.LONG),("flags",w.DWORD),
                ("exe",w.WCHAR*260)]

class JobLimits(c.Structure):
    _fields_ = [("process_time",c.c_int64),("job_time",c.c_int64),("flags",w.DWORD),
                ("min_ws",c.c_size_t),("max_ws",c.c_size_t),("active",w.DWORD),
                ("affinity",c.c_size_t),("priority",w.DWORD),("scheduling",w.DWORD),
                ("io",c.c_uint64*6),("memory",c.c_size_t*4)]

def winproc(name, ret, *params):
    f = getattr(api,name)
    f.restype, f.argtypes = ret, params
    return f

create = winproc("CreateJobObjectW",w.HANDLE,c.c_void_p,w.LPCWSTR)
assign = winproc("AssignProcessToJobObject",w.BOOL,w.HANDLE,w.HANDLE)
configure = winproc("SetInformationJobObject",w.BOOL,w.HANDLE,c.c_int,c.c_void_p,w.DWORD)
terminate = winproc("TerminateJobObject",w.BOOL,w.HANDLE,w.UINT)
close = winproc("CloseHandle",w.BOOL,w.HANDLE)
mutex = winproc("CreateMutexW",w.HANDLE,c.c_void_p,w.BOOL,w.LPCWSTR)
snapshot = winproc("CreateToolhelp32Snapshot",w.HANDLE,w.DWORD,w.DWORD)
first = winproc("Process32FirstW",w.BOOL,w.HANDLE,c.POINTER(ProcessEntry))
next_entry = winproc("Process32NextW",w.BOOL,w.HANDLE,c.POINTER(ProcessEntry))

def engine_running():
    handle=snapshot(2,0)  # TH32CS_SNAPPROCESS
    if handle==w.HANDLE(-1).value: raise c.WinError(c.get_last_error())
    try:
        entry=ProcessEntry()
        entry.size=c.sizeof(entry)
        ok=first(handle,c.byref(entry))
        while ok:
            if entry.exe.casefold() in ("unrealeditor.exe","unrealeditor-cmd.exe","shadercompileworker.exe"):
                return f"{entry.exe} (PID {entry.pid})"
            ok=next_entry(handle,c.byref(entry))
        if c.get_last_error()!=18: raise c.WinError(c.get_last_error())
        return None
    finally:
        close(handle)
def sample():
    m = Memory()
    m.length = c.sizeof(m)
    if not api.GlobalMemoryStatusEx(c.byref(m)):
        raise c.WinError(c.get_last_error())
    return m.free//MB, m.commit_free//MB

def clock():
    t=[c.c_uint64() for _ in range(3)]
    if not api.GetSystemTimes(*map(c.byref,t)):
        raise c.WinError(c.get_last_error())
    return t[0].value,t[1].value+t[2].value

def report(msg):
    print(time.strftime("%H:%M:%S"),msg,flush=True)

def launch(phase):
    if phase=="estado": return run_phase(phase)
    # Compartido por los lanzadores de Windows, incluso durante la espera.
    c.set_last_error(0)
    lock=mutex(None,False,r"Local\AQVILA_TarentoUE5")
    err=c.get_last_error()
    if not lock: raise c.WinError(err)
    try:
        if err==183:  # ERROR_ALREADY_EXISTS
            report("Ya hay un lanzador de Tarento activo. No se iniciará una segunda copia.")
            return 87
        if phase=="prueba":
            return run_phase("logica") or run_phase("captura")
        return run_phase(phase)
    finally:
        close(lock)

def run_phase(phase):
    busy=engine_running()
    if busy:
        report(f"Unreal está ocupado con {busy}.")
        if phase!="estado": return 87
    t1=clock()
    disk=shutil.disk_usage(ROOT).free//MB
    stable=0
    attempts=90 if phase in ("compilar","logica","captura") else 24
    needed=3200 if phase in ("logica","captura","jugar","estado") else 2150
    for i in range(attempts):
        time.sleep(2 if phase=="estado" else 5)
        t2=clock()
        cpu=round(100*(1-(t2[0]-t1[0])/max(1,t2[1]-t1[1])))
        t1=t2
        ram,commit=sample()
        stable=stable+1 if ram>=needed and commit>=3500 and disk>=8000 and cpu<75 else 0
        ready=stable >= (5 if phase in ("logica","captura","jugar") else 2)
        if not i%6 or ready:
            report(f"Libres: RAM {ram} MiB, memoria comprometible {commit} MiB, disco {disk} MiB. CPU al {cpu}%")
        if phase=="estado":
            if ram<needed: report(f"Faltan {needed-ram} MiB de RAM para la prueba.")
            elif not stable or busy: report("El equipo está ocupado. Espera antes de probar.")
            else: report("Lectura favorable. El lanzador comprobará cinco lecturas antes de arrancar.")
            return 0
        if ram<820 or commit<1500:
            report("Memoria insuficiente. Se cancela la espera sin abrir Unreal.")
            return 81
        if ready: break
    else:
        report("Arranque aplazado por falta de recursos.")
        return 81
    exe=ENGINE / "Binaries" / "Win64" / "UnrealEditor-Cmd.exe"
    if not exe.exists(): raise FileNotFoundError(exe)
    env=os.environ.copy()
    env["DOTNET_PROCESSOR_COUNT"]="1"
    env["DOTNET_gcServer"]="0"
    env["DOTNET_GCConserveMemory"]="9"
    # UnrealHeaderTool comparte el proceso de .NET con UnrealBuildTool.
    # El vigilante mide la memoria libre real de Windows también durante esa fase.
    common=[str(exe),str(PROJECT),"-NoSplash","-NoP4","-NoLiveCoding","-unattended","-NoCrashDialog",
            "-NoLogTimes","-stdout","-FullStdOutLogOutput","-MaxCores=2","-NoZenAutoLaunch",
            "-ddc=InstalledNoZenLocalFallback","-NoShaderWorker"]
    if phase=="compilar":
        cmd=[str(ENGINE/"Build"/"BatchFiles"/"Build.bat"),"TarentoEditor","Win64","Development",
             "-Project="+str(PROJECT),"-MaxParallelActions=1","-NoUBA","-NoXGE","-NoHotReloadFromIDE"]
    elif phase=="importar":
        cmd=common+["-run=pythonscript","-script="+str(ROOT/"Taller"/"materiales_ue.py"),"-nullrhi"]
    elif phase in ("logica","captura","jugar"):
        cmd=common+["-game","-windowed","-ResX=800","-ResY=450","-NoScreenMessages",
                    "-DisablePlugins=PythonScriptPlugin,EditorScriptingUtilities","-NoAsyncLoadingThread"]
        if phase=="logica":cmd+=["-nullrhi","-TarentoPrueba"]
        if phase=="captura":cmd+=["-d3d11","-TarentoPrueba","-RenderOffscreen"]
        if phase=="jugar":
            cmd[0]=str(exe.with_name("UnrealEditor.exe"))
            cmd+=["-d3d11"]
        else:
            cmd+=["-nosound"]
    else: raise ValueError(phase)
    busy=engine_running()
    if busy:
        report(f"Se ha detectado {busy} durante la espera. Se cancela el arranque.")
        return 87
    job=create(None,None)
    if not job:raise c.WinError(c.get_last_error())
    # El límite se aplica a la suma del proceso de prueba y sus hijos.
    limit=CpuLimit(1|4, 2400 if phase=="compilar" else 3500)
    # Al cerrar la consola no debe quedar una prueba sin vigilancia.
    lifetime=JobLimits(flags=0x2000)  # JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
    if not (configure(job,9,c.byref(lifetime),c.sizeof(lifetime)) and
            configure(job,15,c.byref(limit),c.sizeof(limit))):
        err=c.get_last_error()
        close(job)
        raise c.WinError(err)
    LOGS.mkdir(exist_ok=True,parents=True)
    path=LOGS/("pc-"+phase+".txt")
    stamp=time.time()
    with path.open("wb") as out:
        priority=sp.IDLE_PRIORITY_CLASS if phase=="compilar" else sp.BELOW_NORMAL_PRIORITY_CLASS
        p=sp.Popen(cmd,cwd=ROOT,env=env,stdout=out,stderr=sp.STDOUT,stdin=sp.DEVNULL,
                   creationflags=priority | (sp.CREATE_NO_WINDOW if phase!="jugar" else 0))
        if not assign(job,int(p._handle)):
            err=c.get_last_error()
            p.terminate()
            raise c.WinError(err)
        started=last=time.monotonic()
        report(f"{phase}, PID {p.pid}, CPU limitada al {limit.rate//100}%, registro {path.name}")
        low=0
        floor=ram
        try:
            while p.poll() is None:
                time.sleep(.65)
                now=time.monotonic()
                ram,commit=sample()
                floor=min(floor,ram)
                low=low+1 if ram<820 or commit<1500 else 0
                timeout=phase!="jugar" and now-started>1200
                if ram<580 or commit<1000 or low>=5 or timeout:
                    report(f"Parada de seguridad: RAM {ram}, margen {commit}, tiempo {round(now-started)} s.")
                    terminate(job,82)
                    p.wait(timeout=12)
                    return 82
                if now-last>=40:
                    report(f"RAM libre {ram} MiB. Mínimo observado {floor} MiB. Margen {commit} MiB.")
                    last=now
        finally:
            if p.poll() is None:terminate(job,83)
            close(job)
    report(f"{phase} terminó con código {p.returncode}. RAM libre mínima {floor} MiB.")
    if p.returncode:
        print(path.read_bytes()[-2000:].decode("utf-8","replace"),flush=True)
    if p.returncode==0 and phase in ("logica","captura"):
        if b"TARENTO_PRUEBA_OK" not in path.read_bytes():
            report("El motor se ha cerrado antes de validar el mirador.")
            return 85
        if phase=="captura":
            for name in ("Inicio","Pozo","Escaleras","Mirador"):
                image=ROOT/"Saved"/("Tarento-"+name+".png")
                if not image.exists() or image.stat().st_mtime < stamp or image.stat().st_size<2048:
                    report("No se ha podido validar la captura nueva de "+name)
                    return 86
    return 0 if p.returncode==0 else 1

if __name__=="__main__":
    sys.exit(launch(sys.argv[1] if len(sys.argv)>1 else "estado"))
