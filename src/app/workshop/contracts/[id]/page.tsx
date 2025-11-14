'use client';

import { useParams, useRouter } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ArrowLeft, CheckCircle, Clock, Upload, User, FileText, Image as ImageIcon, Hammer, Wrench, Link as LinkIcon } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import Link from 'next/link';

const placeholderImageMap = new Map(PlaceHolderImages.map(p => [p.id, p]));

export default function ContractDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { contracts } = useAuth();
  const contractId = typeof params.id === 'string' ? params.id : '';
  const contract = contracts.find(c => c.id === contractId);
  const [isCompleting, setIsCompleting] = useState(false);

  if (!contract) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <FileText className="w-16 h-16 text-muted-foreground mb-4"/>
        <h2 className="text-2xl font-bold">Contrato no Encontrado</h2>
        <p className="text-muted-foreground">El contrato con ID "{contractId}" no se pudo encontrar.</p>
        <Button onClick={() => router.back()} className="mt-4">Regresar</Button>
      </div>
    );
  }

  const handleMarkAsComplete = () => {
    setIsCompleting(true);
    // Simulate API call to update status
    setTimeout(() => {
      toast({
        title: "¡Proyecto Completado!",
        description: `El contrato ${contract.id} ha sido marcado como completado.`
      });
      router.push('/workshop/dashboard');
      setIsCompleting(false);
    }, 1000);
  }

  const projectFiles = contract.files.map(id => placeholderImageMap.get(id)).filter(Boolean);
  const progressPhotos = contract.progressPhotos.map(id => placeholderImageMap.get(id)).filter(Boolean);
  const projectLinks = contract.projectLinks?.split('\n').filter(link => link.trim() !== '') || [];

  return (
    <>
      <PageHeader title="Detalles del Contrato" description={`Viendo contrato ${contract.id}`}>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2" /> Volver al Panel
        </Button>
      </PageHeader>
      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>{contract.projectDescription}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                 <div>
                    <h3 className="font-semibold mb-4 flex items-center gap-2"><FileText/> Archivos y Enlaces del Proyecto</h3>
                    {projectFiles.length > 0 && (
                        <div className="mb-4">
                            <h4 className="font-medium text-sm mb-2 flex items-center gap-2"><ImageIcon/> Imágenes y Archivos</h4>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {projectFiles.map((file) => file && (
                                <a key={file.id} href={file.imageUrl} target="_blank" rel="noopener noreferrer" className="block rounded-lg overflow-hidden border hover:opacity-80 transition-opacity">
                                <Image
                                    src={file.imageUrl}
                                    alt={file.description}
                                    width={600}
                                    height={400}
                                    data-ai-hint={file.imageHint}
                                    className="aspect-video object-cover"
                                />
                                </a>
                            ))}
                            </div>
                        </div>
                    )}
                    {projectLinks.length > 0 && (
                        <div>
                            <h4 className="font-medium text-sm mb-2 flex items-center gap-2"><LinkIcon/> Enlaces de Referencia</h4>
                            <div className="space-y-2">
                                {projectLinks.map((link, index) => (
                                    <Link key={index} href={link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 rounded-md bg-muted hover:bg-muted/80 text-sm text-primary underline-offset-4 hover:underline">
                                       <LinkIcon className="h-4 w-4" />
                                       <span className="truncate">{link}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                     {(projectFiles.length === 0 && projectLinks.length === 0) && (
                        <p className="text-sm text-muted-foreground">No se adjuntaron archivos ni enlaces para este proyecto.</p>
                     )}
                 </div>

                {contract.status === 'in_process' ? (
                  <Alert>
                      <Clock className="h-4 w-4" />
                      <AlertTitle>En Proceso</AlertTitle>
                      <AlertDescription>
                          Este proyecto vence el {format(contract.deliveryDate, 'd \'de\' MMMM \'de\' yyyy', { locale: es })}.
                      </AlertDescription>
                  </Alert>
                 ) : (
                  <Alert variant="default" className="bg-primary/10 border-primary/20">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      <AlertTitle className="text-primary">Completado</AlertTitle>
                      <AlertDescription className="text-primary/90">
                          Este proyecto fue completado.
                      </AlertDescription>
                  </Alert>
                 )}
               </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Wrench/> Actualización de Progreso</CardTitle>
              <CardDescription>Registra los materiales usados, procedimientos y sube fotos de tu progreso.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2"><Hammer/> Materiales Usados</h3>
                  <Textarea defaultValue={contract.usedMaterials.join('\n')} placeholder="Lista de materiales usados, ej., Filamento PLA - 200g..."/>
               </div>
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2"><Wrench/> Procedimientos</h3>
                  <Textarea defaultValue={contract.procedures.join('\n')} placeholder="Describe los pasos tomados, ej., Impresión 3D a 0.2mm de altura de capa..."/>
               </div>
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2"><ImageIcon/> Fotos de Progreso</h3>
                  {progressPhotos.length > 0 && (
                     <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                        {progressPhotos.map((photo) => photo && (
                          <div key={photo.id} className="rounded-lg overflow-hidden border">
                              <Image
                                src={photo.imageUrl}
                                alt={photo.description}
                                width={600}
                                height={400}
                                data-ai-hint={photo.imageHint}
                                className="aspect-video object-cover"
                              />
                          </div>
                        ))}
                      </div>
                  )}
                  <div className="flex items-center gap-2 p-4 border-2 border-dashed rounded-lg">
                    <Upload className="text-muted-foreground"/>
                    <Label htmlFor="progress-photo-upload" className="text-muted-foreground flex-1 cursor-pointer">
                      Haz clic para subir fotos de progreso
                    </Label>
                    <Input id="progress-photo-upload" type="file" className="sr-only"/>
                  </div>
               </div>
            </CardContent>
            <CardFooter>
                <Button>Guardar Progreso</Button>
            </CardFooter>
          </Card>

        </div>
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><User/> Detalles del Cliente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
                <p><strong>Nombre:</strong> {contract.client.name}</p>
                <p><strong>Email:</strong> {contract.client.email}</p>
                <p><strong>Teléfono:</strong> {contract.client.phone}</p>
            </CardContent>
          </Card>
          {contract.status === 'in_process' && (
             <Card className="bg-card">
                <CardHeader>
                <CardTitle>Finalizar Proyecto</CardTitle>
                <CardDescription>Cuando el trabajo esté hecho, márcalo como completado.</CardDescription>
                </CardHeader>
                <CardContent>
                <Button className="w-full" onClick={handleMarkAsComplete} disabled={isCompleting}>
                    {isCompleting ? 'Finalizando...' : 'Marcar como Completado'}
                </Button>
                </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
