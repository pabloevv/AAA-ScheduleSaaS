import { useState, useCallback, useEffect } from "react";
import { Check, Edit2, Users, Clock3 } from "lucide-react";
import { api } from "../lib/api";
import { useCarga } from "../hooks/useCarga";
import { useNotificacion } from "../contextos/NotificacionesContexto";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { cn } from "../lib/utilidades";
import type { Empleado, Servicio } from "../types";

export function EditorServiciosBeta() {
  const cargar = useCallback(() => api.obtenerConfiguracion(), []);
  const { datos, cargando, error } = useCarga(cargar);
  const notificar = useNotificacion();

  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [editando, setEditando] = useState<Servicio | null>(null);

  // Inicializar estado desde localStorage o API
  useEffect(() => {
    if (datos && !cargando && !error) {
      const serviciosBorrador = localStorage.getItem("nebula:servicios");
      const empleadosBorrador = localStorage.getItem("nebula:empleados");
      
      if (serviciosBorrador) {
        setServicios(JSON.parse(serviciosBorrador));
      } else {
        setServicios(datos.servicios);
      }

      if (empleadosBorrador) {
        setEmpleados(JSON.parse(empleadosBorrador));
      } else {
        setEmpleados(datos.empleados);
      }
    }
  }, [datos, cargando, error]);

  const guardarCambios = (servicioActualizado: Servicio, empleadosActualizados: Empleado[]) => {
    const nuevosServicios = servicios.map(s => s.id === servicioActualizado.id ? servicioActualizado : s);
    setServicios(nuevosServicios);
    setEmpleados(empleadosActualizados);
    
    localStorage.setItem("nebula:servicios", JSON.stringify(nuevosServicios));
    localStorage.setItem("nebula:empleados", JSON.stringify(empleadosActualizados));
    
    setEditando(null);
    notificar("Servicio actualizado correctamente.");
  };

  const alternarEmpleado = (empleado: Empleado) => {
    if (!editando) return;
    const tieneServicio = empleado.servicioIds.includes(editando.id);
    const nuevosIds = tieneServicio 
      ? empleado.servicioIds.filter(id => id !== editando.id)
      : [...empleado.servicioIds, editando.id];
      
    const empleadosActualizados = empleados.map(e => 
      e.id === empleado.id ? { ...e, servicioIds: nuevosIds } : e
    );
    
    // Solo actualizamos el estado temporal hasta que se haga clic en Guardar
    setEmpleados(empleadosActualizados);
  };

  if (cargando) return <div className="p-4 text-center text-sm text-slate-500 animate-pulse">Cargando datos...</div>;
  if (error || !datos) return <div className="p-4 text-center text-sm text-red-500">Error al cargar datos.</div>;

  if (editando) {
    return (
      <div className="rounded-3xl bg-slate-50 p-5 mt-5 animate-entrada">
        <div className="flex items-center gap-2 mb-4">
          <button className="text-xs font-bold text-slate-500 hover:text-primario" onClick={() => setEditando(null)}>
            Volver
          </button>
          <span className="text-slate-300">/</span>
          <span className="text-xs font-bold text-slate-900">Editar servicio</span>
        </div>

        <div className="space-y-4">
          <label className="block space-y-2 text-xs font-bold">
            Nombre del servicio
            <Input value={editando.nombre} onChange={e => setEditando({...editando, nombre: e.target.value})} />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block space-y-2 text-xs font-bold">
              Duración (minutos)
              <Input type="number" value={editando.duracionMinutos} onChange={e => setEditando({...editando, duracionMinutos: Number(e.target.value)})} />
            </label>
            <label className="block space-y-2 text-xs font-bold">
              Precio (¢)
              <Input type="number" value={editando.precio} onChange={e => setEditando({...editando, precio: Number(e.target.value)})} />
            </label>
          </div>
          
          <div className="pt-4 mt-4 border-t border-slate-200">
            <p className="text-sm font-extrabold flex items-center gap-2 mb-3">
              <Users className="h-4 w-4 text-slate-400" /> Empleados asignados
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              {empleados.map(empleado => {
                const asignado = empleado.servicioIds.includes(editando.id);
                return (
                  <button
                    key={empleado.id}
                    onClick={() => alternarEmpleado(empleado)}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-xl border text-left transition",
                      asignado ? "border-primario bg-primario/5 ring-1 ring-primario/20" : "border-slate-200 bg-white hover:border-slate-300"
                    )}
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg text-[9px] font-extrabold text-white" style={{ backgroundColor: empleado.color }}>
                      {empleado.iniciales}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate">{empleado.nombre}</p>
                      <p className="text-[9px] text-slate-500 truncate">{empleado.cargo}</p>
                    </div>
                    <div className={cn("h-4 w-4 rounded-full flex items-center justify-center transition-colors", asignado ? "bg-primario text-white" : "border border-slate-300")}>
                      {asignado && <Check className="h-2.5 w-2.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variante="fantasma" onClick={() => {
              setEditando(null);
              // Restaurar empleados si cancela (refrescando desde localStorage o datos API)
              const empleadosBorrador = localStorage.getItem("nebula:empleados");
              setEmpleados(empleadosBorrador ? JSON.parse(empleadosBorrador) : datos.empleados);
            }}>
              Cancelar
            </Button>
            <Button onClick={() => guardarCambios(editando, empleados)}>
              Guardar cambios
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5 rounded-3xl bg-slate-50 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-extrabold">Gestión de Servicios (Beta)</p>
          <p className="mt-1 text-[11px] text-slate-500">Edita los servicios y elige qué empleados pueden realizarlos.</p>
        </div>
        <Button variante="fantasma" tamano="pequeno" onClick={() => {
          localStorage.removeItem("nebula:servicios");
          localStorage.removeItem("nebula:empleados");
          setServicios(datos.servicios);
          setEmpleados(datos.empleados);
          notificar("Servicios restaurados a los valores de fábrica.");
        }}>
          Restaurar
        </Button>
      </div>

      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 barra-desplazamiento">
        {servicios.map(servicio => {
          const empleadosAsignados = empleados.filter(e => e.servicioIds.includes(servicio.id));
          return (
            <div key={servicio.id} className="flex items-center justify-between p-3 bg-white rounded-2xl border border-slate-100 shadow-sm group hover:border-primario/30 transition">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{servicio.nombre}</p>
                <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500">
                  <span className="flex items-center gap-1"><Clock3 className="h-3 w-3" /> {servicio.duracionMinutos} min</span>
                  <span>•</span>
                  <span>{empleadosAsignados.length} empleados</span>
                </div>
              </div>
              <Button variante="fantasma" tamano="pequeno" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setEditando(servicio)}>
                <Edit2 className="h-3.5 w-3.5 mr-1" /> Editar
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
