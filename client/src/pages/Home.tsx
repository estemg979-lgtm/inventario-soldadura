import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, Edit2, Plus, Package, TrendingDown, ShoppingCart, FileText, HardDrive, Download, Upload } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";

const CATEGORIES = [
  "Gases",
  "Protección Personal",
  "Herramientas",
  "Consumibles",
  "Metales Base",
  "Accesorios",
  "Ropa",
  "Ferretería",
  "Maquinaria",
  "Otros"
];

const STATUSES = ["Pendiente", "Recibido", "Cancelado"];

interface Material {
  id: string;
  nombre: string;
  categoria: string;
  proveedor: string;
  stockInicial: number;
  stockMinimo: number;
  createdAt: string;
}

interface Consumo {
  id: string;
  materialId: string;
  materialNombre: string;
  cantidad: number;
  fecha: string;
}

interface Pedido {
  id: string;
  materialId: string;
  materialNombre: string;
  cantidad: number;
  estado: string;
  fecha: string;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState("inventario");
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [consumos, setConsumos] = useState<Consumo[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [dialogType, setDialogType] = useState<"material" | "consumo" | "pedido">("material");
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    nombre: "",
    categoria: "",
    proveedor: "",
    stockInicial: 0,
    stockMinimo: 0,
  });

  const [consumoFormData, setConsumoFormData] = useState({
    materialId: "",
    cantidad: 0,
  });

  const [pedidoFormData, setPedidoFormData] = useState({
    materialId: "",
    cantidad: 0,
    estado: "Pendiente",
  });

  // Cargar datos del localStorage
  useEffect(() => {
    const stored = localStorage.getItem("soldadura_materiales");
    if (stored) setMateriales(JSON.parse(stored));
    
    const storedConsumos = localStorage.getItem("soldadura_consumos");
    if (storedConsumos) setConsumos(JSON.parse(storedConsumos));
    
    const storedPedidos = localStorage.getItem("soldadura_pedidos");
    if (storedPedidos) setPedidos(JSON.parse(storedPedidos));
  }, []);

  // Guardar materiales
  const saveMateriales = (data: Material[]) => {
    setMateriales(data);
    localStorage.setItem("soldadura_materiales", JSON.stringify(data));
  };

  // Guardar consumos
  const saveConsumos = (data: Consumo[]) => {
    setConsumos(data);
    localStorage.setItem("soldadura_consumos", JSON.stringify(data));
  };

  // Guardar pedidos
  const savePedidos = (data: Pedido[]) => {
    setPedidos(data);
    localStorage.setItem("soldadura_pedidos", JSON.stringify(data));
  };

  // ===== MATERIALES =====
  const handleSaveMaterial = () => {
    if (!formData.nombre || !formData.categoria) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    if (editingId) {
      const updated = materiales.map(m =>
        m.id === editingId ? { ...m, ...formData } : m
      );
      saveMateriales(updated);
      toast.success("Material actualizado");
    } else {
      const newMaterial: Material = {
        id: `MAT-${String(materiales.length + 1).padStart(3, "0")}`,
        ...formData,
        createdAt: new Date().toISOString(),
      };
      saveMateriales([...materiales, newMaterial]);
      toast.success("Material agregado");
    }

    setShowDialog(false);
    setEditingId(null);
    setFormData({ nombre: "", categoria: "", proveedor: "", stockInicial: 0, stockMinimo: 0 });
  };

  const handleDeleteMaterial = (id: string) => {
    saveMateriales(materiales.filter(m => m.id !== id));
    toast.success("Material eliminado");
  };

  const handleEditMaterial = (material: Material) => {
    setFormData({
      nombre: material.nombre,
      categoria: material.categoria,
      proveedor: material.proveedor,
      stockInicial: material.stockInicial,
      stockMinimo: material.stockMinimo,
    });
    setEditingId(material.id);
    setDialogType("material");
    setShowDialog(true);
  };

  // ===== CONSUMOS =====
  const handleSaveConsumo = () => {
    if (!consumoFormData.materialId || consumoFormData.cantidad <= 0) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    const material = materiales.find(m => m.id === consumoFormData.materialId);
    if (!material) {
      toast.error("Material no encontrado");
      return;
    }

    const newConsumo: Consumo = {
      id: `CON-${String(consumos.length + 1).padStart(3, "0")}`,
      materialId: consumoFormData.materialId,
      materialNombre: material.nombre,
      cantidad: consumoFormData.cantidad,
      fecha: new Date().toISOString().split("T")[0],
    };

    saveConsumos([...consumos, newConsumo]);
    toast.success("Consumo registrado");
    setShowDialog(false);
    setConsumoFormData({ materialId: "", cantidad: 0 });
  };

  const handleDeleteConsumo = (id: string) => {
    saveConsumos(consumos.filter(c => c.id !== id));
    toast.success("Consumo eliminado");
  };

  // ===== PEDIDOS =====
  const handleSavePedido = () => {
    if (!pedidoFormData.materialId || pedidoFormData.cantidad <= 0) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    const material = materiales.find(m => m.id === pedidoFormData.materialId);
    if (!material) {
      toast.error("Material no encontrado");
      return;
    }

    const newPedido: Pedido = {
      id: `PED-${String(pedidos.length + 1).padStart(3, "0")}`,
      materialId: pedidoFormData.materialId,
      materialNombre: material.nombre,
      cantidad: pedidoFormData.cantidad,
      estado: pedidoFormData.estado,
      fecha: new Date().toISOString().split("T")[0],
    };

    savePedidos([...pedidos, newPedido]);
    toast.success("Pedido creado");
    setShowDialog(false);
    setPedidoFormData({ materialId: "", cantidad: 0, estado: "Pendiente" });
  };

  const handleDeletePedido = (id: string) => {
    savePedidos(pedidos.filter(p => p.id !== id));
    toast.success("Pedido eliminado");
  };

  const updatePedidoStatus = (id: string, newStatus: string) => {
    const updated = pedidos.map(p =>
      p.id === id ? { ...p, estado: newStatus } : p
    );
    savePedidos(updated);
    toast.success("Estado actualizado");
  };

  // ===== EXCEL EXPORT/IMPORT =====
  const exportToExcel = () => {
    const workbook = XLSX.utils.book_new();

    // Hoja de Materiales
    const materialesSheet = XLSX.utils.json_to_sheet(materiales);
    XLSX.utils.book_append_sheet(workbook, materialesSheet, "Materiales");

    // Hoja de Consumos
    const consumosSheet = XLSX.utils.json_to_sheet(consumos);
    XLSX.utils.book_append_sheet(workbook, consumosSheet, "Consumos");

    // Hoja de Pedidos
    const pedidosSheet = XLSX.utils.json_to_sheet(pedidos);
    XLSX.utils.book_append_sheet(workbook, pedidosSheet, "Pedidos");

    XLSX.writeFile(workbook, `soldadura-backup-${new Date().toISOString().split("T")[0]}.xlsx`);
    toast.success("Backup descargado exitosamente");
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = event.target?.result as ArrayBuffer;
        const workbook = XLSX.read(data, { type: "array" });
        
        // Leer Materiales
        if (workbook.SheetNames.includes("Materiales")) {
          const materialesData = XLSX.utils.sheet_to_json<Material>(workbook.Sheets["Materiales"]);
          if (materialesData.length > 0) {
            saveMateriales(materialesData);
          }
        }

        // Leer Consumos
        if (workbook.SheetNames.includes("Consumos")) {
          const consumosData = XLSX.utils.sheet_to_json<Consumo>(workbook.Sheets["Consumos"]);
          if (consumosData.length > 0) {
            saveConsumos(consumosData);
          }
        }

        // Leer Pedidos
        if (workbook.SheetNames.includes("Pedidos")) {
          const pedidosData = XLSX.utils.sheet_to_json<Pedido>(workbook.Sheets["Pedidos"]);
          if (pedidosData.length > 0) {
            savePedidos(pedidosData);
          }
        }

        toast.success("Datos importados correctamente");
      } catch (error) {
        console.error("Error detallado:", error);
        toast.error("Error al importar archivo. Verifica que sea un Excel válido");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // ===== FILTROS Y CÁLCULOS =====
  const filteredMateriales = materiales.filter(m =>
    m.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.categoria.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.proveedor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredConsumos = consumos.filter(c =>
    c.materialNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.materialId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPedidos = pedidos.filter(p =>
    p.materialNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.materialId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalMateriales = materiales.length;
  const totalStock = materiales.reduce((sum, m) => sum + m.stockInicial, 0);
  const stockBajo = materiales.filter(m => m.stockInicial < m.stockMinimo).length;
  const totalConsumos = consumos.reduce((sum, c) => sum + c.cantidad, 0);
  const totalPedidos = pedidos.length;
  const pedidosPendientes = pedidos.filter(p => p.estado === "Pendiente").length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-8 shadow-md">
        <div className="container mx-auto">
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">SOLDADURA PRO</h1>
          <p className="text-primary-foreground/80 font-medium">Control de Inventario - Curso de Soldadura</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="container mx-auto mt-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-6 mb-10 bg-muted border border-border p-1 rounded-xl">
            <TabsTrigger value="dashboard" className="flex items-center gap-2 rounded-lg py-2">
              <Package className="w-4 h-4" />
              <span>Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="inventario" className="flex items-center gap-2 rounded-lg py-2">
              <Package className="w-4 h-4" />
              <span>Inventario</span>
            </TabsTrigger>
            <TabsTrigger value="consumo" className="flex items-center gap-2 rounded-lg py-2">
              <TrendingDown className="w-4 h-4" />
              <span>Consumo</span>
            </TabsTrigger>
            <TabsTrigger value="pedidos" className="flex items-center gap-2 rounded-lg py-2">
              <ShoppingCart className="w-4 h-4" />
              <span>Pedidos</span>
            </TabsTrigger>
            <TabsTrigger value="reportes" className="flex items-center gap-2 rounded-lg py-2">
              <FileText className="w-4 h-4" />
              <span>Reportes</span>
            </TabsTrigger>
            <TabsTrigger value="backup" className="flex items-center gap-2 rounded-lg py-2">
              <HardDrive className="w-4 h-4" />
              <span>Backup</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="border-none shadow-sm bg-card hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Total Materiales</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-primary">{totalMateriales}</div>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-card hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Stock Total</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-blue-600">{totalStock}</div>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-card hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Stock Bajo</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-red-500">{stockBajo}</div>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-card hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Total Consumos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-emerald-600">{totalConsumos}</div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Inventario Tab */}
          <TabsContent value="inventario" className="space-y-8 animate-in fade-in duration-500">
            <div className="flex gap-4 flex-col md:flex-row items-center justify-between">
              <Input
                placeholder="Buscar por nombre, categoría, proveedor o ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-xl bg-card border-border h-12 text-foreground rounded-lg"
              />
              <Button
                onClick={() => {
                  setEditingId(null);
                  setFormData({ nombre: "", categoria: "", proveedor: "", stockInicial: 0, stockMinimo: 0 });
                  setDialogType("material");
                  setShowDialog(true);
                }}
                className="h-12 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-lg shadow-sm transition-all active:scale-95"
              >
                <Plus className="w-5 h-5 mr-2" />
                NUEVO MATERIAL
              </Button>
            </div>

            {filteredMateriales.length === 0 ? (
              <div className="text-center py-24 bg-card rounded-2xl border border-dashed border-border shadow-sm">
                <Package className="w-20 h-20 mx-auto text-muted-foreground/30 mb-6" />
                <p className="text-muted-foreground text-xl font-medium">SIN MATERIALES REGISTRADOS</p>
                <p className="text-muted-foreground/60 mt-2">Haz clic en "Nuevo Material" para comenzar</p>
              </div>
            ) : (
              <div className="grid gap-6">
                {filteredMateriales.map((material) => (
                  <Card key={material.id} className="border-none shadow-sm bg-card hover:shadow-lg hover:ring-1 hover:ring-primary/20 transition-all duration-300">
                    <CardContent className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 items-center">
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">ID</p>
                          <p className="font-mono text-sm font-bold text-primary mt-1">{material.id}</p>
                        </div>
                        <div className="lg:col-span-2">
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">Nombre</p>
                          <p className="font-bold text-lg text-foreground mt-1">{material.nombre}</p>
                          <p className="text-sm text-muted-foreground">{material.categoria} • {material.proveedor}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">Stock</p>
                          <p className={`text-2xl font-black mt-1 ${material.stockInicial < material.stockMinimo ? "text-red-500" : "text-foreground"}`}>
                            {material.stockInicial}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">Estado</p>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold mt-2 ${
                            material.stockInicial < material.stockMinimo 
                            ? "bg-red-100 text-red-700" 
                            : "bg-emerald-100 text-emerald-700"
                          }`}>
                            {material.stockInicial < material.stockMinimo ? "CRÍTICO" : "ÓPTIMO"}
                          </span>
                        </div>
                        <div className="flex justify-end gap-3">
                          <Button variant="outline" size="icon" onClick={() => handleEditMaterial(material)} className="h-10 w-10 border-border hover:bg-accent text-muted-foreground hover:text-foreground">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="icon" onClick={() => handleDeleteMaterial(material.id)} className="h-10 w-10 border-border hover:bg-red-50 text-red-500 hover:text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Consumo Tab */}
          <TabsContent value="consumo" className="space-y-8 animate-in fade-in duration-500">
            <div className="flex gap-4 flex-col md:flex-row items-center justify-between">
              <Input
                placeholder="Buscar por material o ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-xl bg-card border-border h-12 text-foreground rounded-lg"
              />
              <Button
                onClick={() => {
                  setConsumoFormData({ materialId: "", cantidad: 0 });
                  setDialogType("consumo");
                  setShowDialog(true);
                }}
                className="h-12 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-lg shadow-sm transition-all active:scale-95"
              >
                <Plus className="w-5 h-5 mr-2" />
                REGISTRAR CONSUMO
              </Button>
            </div>

            {filteredConsumos.length === 0 ? (
              <div className="text-center py-24 bg-card rounded-2xl border border-dashed border-border shadow-sm">
                <TrendingDown className="w-20 h-20 mx-auto text-muted-foreground/30 mb-6" />
                <p className="text-muted-foreground text-xl font-medium">SIN CONSUMOS REGISTRADOS</p>
                <p className="text-muted-foreground/60 mt-2">Haz clic en "Registrar Consumo" para comenzar</p>
              </div>
            ) : (
              <div className="grid gap-6">
                {filteredConsumos.map((consumo) => (
                  <Card key={consumo.id} className="border-none shadow-sm bg-card hover:shadow-lg transition-all duration-300">
                    <CardContent className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 items-center">
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">ID</p>
                          <p className="font-mono text-sm font-bold text-primary mt-1">{consumo.id}</p>
                        </div>
                        <div className="lg:col-span-2">
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">Material</p>
                          <p className="font-bold text-lg text-foreground mt-1">{consumo.materialNombre}</p>
                          <p className="text-sm text-muted-foreground">{consumo.materialId}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">Cantidad</p>
                          <p className="text-2xl font-bold text-foreground mt-1">{consumo.cantidad}</p>
                        </div>
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">Fecha</p>
                            <p className="text-sm text-foreground mt-1">{consumo.fecha}</p>
                          </div>
                          <Button variant="outline" size="icon" onClick={() => handleDeleteConsumo(consumo.id)} className="h-10 w-10 border-border hover:bg-red-50 text-red-500 hover:text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Pedidos Tab */}
          <TabsContent value="pedidos" className="space-y-8 animate-in fade-in duration-500">
            <div className="flex gap-4 flex-col md:flex-row items-center justify-between">
              <Input
                placeholder="Buscar por material o ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-xl bg-card border-border h-12 text-foreground rounded-lg"
              />
              <Button
                onClick={() => {
                  setPedidoFormData({ materialId: "", cantidad: 0, estado: "Pendiente" });
                  setDialogType("pedido");
                  setShowDialog(true);
                }}
                className="h-12 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-lg shadow-sm transition-all active:scale-95"
              >
                <Plus className="w-5 h-5 mr-2" />
                NUEVO PEDIDO
              </Button>
            </div>

            {filteredPedidos.length === 0 ? (
              <div className="text-center py-24 bg-card rounded-2xl border border-dashed border-border shadow-sm">
                <ShoppingCart className="w-20 h-20 mx-auto text-muted-foreground/30 mb-6" />
                <p className="text-muted-foreground text-xl font-medium">SIN PEDIDOS REGISTRADOS</p>
                <p className="text-muted-foreground/60 mt-2">Haz clic en "Nuevo Pedido" para comenzar</p>
              </div>
            ) : (
              <div className="grid gap-6">
                {filteredPedidos.map((pedido) => (
                  <Card key={pedido.id} className="border-none shadow-sm bg-card hover:shadow-lg transition-all duration-300">
                    <CardContent className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 items-center">
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">ID</p>
                          <p className="font-mono text-sm font-bold text-primary mt-1">{pedido.id}</p>
                        </div>
                        <div className="lg:col-span-2">
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">Material</p>
                          <p className="font-bold text-lg text-foreground mt-1">{pedido.materialNombre}</p>
                          <p className="text-sm text-muted-foreground">{pedido.materialId}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">Cantidad</p>
                          <p className="text-2xl font-bold text-foreground mt-1">{pedido.cantidad}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">Estado</p>
                          <Select value={pedido.estado} onValueChange={(value) => updatePedidoStatus(pedido.id, value)}>
                            <SelectTrigger className="h-10 bg-background border-border mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-card border-border">
                              {STATUSES.map(status => (
                                <SelectItem key={status} value={status}>{status}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex justify-end gap-3">
                          <div className="text-right">
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">Fecha</p>
                            <p className="text-sm text-foreground mt-1">{pedido.fecha}</p>
                          </div>
                          <Button variant="outline" size="icon" onClick={() => handleDeletePedido(pedido.id)} className="h-10 w-10 border-border hover:bg-red-50 text-red-500 hover:text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Reportes Tab */}
          <TabsContent value="reportes" className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="border-none shadow-sm bg-card">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Total Pedidos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-primary">{totalPedidos}</div>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-card">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Pedidos Pendientes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-yellow-600">{pedidosPendientes}</div>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-card">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Pedidos Recibidos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-emerald-600">{pedidos.filter(p => p.estado === "Recibido").length}</div>
                </CardContent>
              </Card>
            </div>

            <Card className="border-none shadow-sm bg-card">
              <CardHeader>
                <CardTitle>Resumen de Materiales</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {materiales.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No hay materiales registrados</p>
                  ) : (
                    <div className="space-y-3">
                      {materiales.map((material) => (
                        <div key={material.id} className="flex justify-between items-center p-3 bg-background rounded-lg border border-border">
                          <div>
                            <p className="font-bold text-foreground">{material.nombre}</p>
                            <p className="text-sm text-muted-foreground">{material.categoria}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-primary">{material.stockInicial}</p>
                            <p className="text-xs text-muted-foreground">Mín: {material.stockMinimo}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Backup Tab */}
          <TabsContent value="backup" className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-none shadow-sm bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Download className="w-5 h-5" />
                    Descargar Backup
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">Descarga todos tus datos en formato Excel (.xlsx)</p>
                  <Button
                    onClick={exportToExcel}
                    className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-lg shadow-sm transition-all active:scale-95"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    DESCARGAR EXCEL
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    Cargar Backup
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">Carga un archivo Excel con tus datos guardados</p>
                  <label className="w-full">
                    <input
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={handleImportExcel}
                      className="hidden"
                    />
                    <Button
                      className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-lg shadow-sm transition-all active:scale-95 cursor-pointer"
                      asChild
                    >
                      <span>
                        <Upload className="w-5 h-5 mr-2" />
                        CARGAR EXCEL
                      </span>
                    </Button>
                  </label>
                </CardContent>
              </Card>
            </div>

            <Card className="border-none shadow-sm bg-card">
              <CardHeader>
                <CardTitle>Información de Backup</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between p-3 bg-background rounded-lg border border-border">
                    <span className="text-muted-foreground">Materiales:</span>
                    <span className="font-bold text-foreground">{materiales.length}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-background rounded-lg border border-border">
                    <span className="text-muted-foreground">Consumos:</span>
                    <span className="font-bold text-foreground">{consumos.length}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-background rounded-lg border border-border">
                    <span className="text-muted-foreground">Pedidos:</span>
                    <span className="font-bold text-foreground">{pedidos.length}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-background rounded-lg border border-border">
                    <span className="text-muted-foreground">Última actualización:</span>
                    <span className="font-bold text-foreground">{new Date().toLocaleString("es-ES")}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Dialog Material */}
      {dialogType === "material" && (
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="sm:max-w-[500px] bg-card border-border rounded-2xl p-8">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-foreground">
                {editingId ? "EDITAR MATERIAL" : "NUEVO MATERIAL"}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-6 py-6">
              <div className="grid gap-2">
                <label className="text-sm font-bold text-muted-foreground uppercase">Nombre del Material</label>
                <Input
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="h-12 bg-background border-border"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-sm font-bold text-muted-foreground uppercase">Categoría</label>
                  <Select
                    value={formData.categoria}
                    onValueChange={(v) => setFormData({ ...formData, categoria: v })}
                  >
                    <SelectTrigger className="h-12 bg-background border-border">
                      <SelectValue placeholder="Seleccionar..." />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {CATEGORIES.map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-bold text-muted-foreground uppercase">Proveedor</label>
                  <Input
                    value={formData.proveedor}
                    onChange={(e) => setFormData({ ...formData, proveedor: e.target.value })}
                    className="h-12 bg-background border-border"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-sm font-bold text-muted-foreground uppercase">Stock Inicial</label>
                  <Input
                    type="number"
                    value={formData.stockInicial}
                    onChange={(e) => setFormData({ ...formData, stockInicial: Number(e.target.value) })}
                    className="h-12 bg-background border-border"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-bold text-muted-foreground uppercase">Stock Mínimo</label>
                  <Input
                    type="number"
                    value={formData.stockMinimo}
                    onChange={(e) => setFormData({ ...formData, stockMinimo: Number(e.target.value) })}
                    className="h-12 bg-background border-border"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-4">
              <Button variant="ghost" onClick={() => setShowDialog(false)} className="h-12 px-6 font-bold text-muted-foreground">
                CANCELAR
              </Button>
              <Button onClick={handleSaveMaterial} className="h-12 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-md">
                GUARDAR CAMBIOS
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog Consumo */}
      {dialogType === "consumo" && (
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="sm:max-w-[500px] bg-card border-border rounded-2xl p-8">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-foreground">REGISTRAR CONSUMO</DialogTitle>
            </DialogHeader>
            <div className="grid gap-6 py-6">
              <div className="grid gap-2">
                <label className="text-sm font-bold text-muted-foreground uppercase">Material</label>
                <Select
                  value={consumoFormData.materialId}
                  onValueChange={(v) => setConsumoFormData({ ...consumoFormData, materialId: v })}
                >
                  <SelectTrigger className="h-12 bg-background border-border">
                    <SelectValue placeholder="Seleccionar material..." />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {materiales.map(m => (
                      <SelectItem key={m.id} value={m.id}>{m.nombre} ({m.id})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-bold text-muted-foreground uppercase">Cantidad Consumida</label>
                <Input
                  type="number"
                  value={consumoFormData.cantidad}
                  onChange={(e) => setConsumoFormData({ ...consumoFormData, cantidad: Number(e.target.value) })}
                  className="h-12 bg-background border-border"
                  min="1"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-4">
              <Button variant="ghost" onClick={() => setShowDialog(false)} className="h-12 px-6 font-bold text-muted-foreground">
                CANCELAR
              </Button>
              <Button onClick={handleSaveConsumo} className="h-12 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-md">
                REGISTRAR
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog Pedido */}
      {dialogType === "pedido" && (
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="sm:max-w-[500px] bg-card border-border rounded-2xl p-8">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-foreground">NUEVO PEDIDO</DialogTitle>
            </DialogHeader>
            <div className="grid gap-6 py-6">
              <div className="grid gap-2">
                <label className="text-sm font-bold text-muted-foreground uppercase">Material</label>
                <Select
                  value={pedidoFormData.materialId}
                  onValueChange={(v) => setPedidoFormData({ ...pedidoFormData, materialId: v })}
                >
                  <SelectTrigger className="h-12 bg-background border-border">
                    <SelectValue placeholder="Seleccionar material..." />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {materiales.map(m => (
                      <SelectItem key={m.id} value={m.id}>{m.nombre} ({m.id})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-bold text-muted-foreground uppercase">Cantidad</label>
                <Input
                  type="number"
                  value={pedidoFormData.cantidad}
                  onChange={(e) => setPedidoFormData({ ...pedidoFormData, cantidad: Number(e.target.value) })}
                  className="h-12 bg-background border-border"
                  min="1"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-bold text-muted-foreground uppercase">Estado</label>
                <Select
                  value={pedidoFormData.estado}
                  onValueChange={(v) => setPedidoFormData({ ...pedidoFormData, estado: v })}
                >
                  <SelectTrigger className="h-12 bg-background border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {STATUSES.map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-4">
              <Button variant="ghost" onClick={() => setShowDialog(false)} className="h-12 px-6 font-bold text-muted-foreground">
                CANCELAR
              </Button>
              <Button onClick={handleSavePedido} className="h-12 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-md">
                CREAR PEDIDO
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
