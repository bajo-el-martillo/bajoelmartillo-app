import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <span className="font-heading text-base font-semibold tracking-tight">
            Bajo el Martillo
          </span>
          <Badge variant="outline">Sitio en construcción</Badge>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-10 px-6 py-16 md:flex-row md:items-center">
        <div className="flex flex-col gap-4 md:flex-1">
          <Badge variant="secondary" className="w-fit">
            Remates judiciales y voluntarios
          </Badge>
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            Remates claros, pujas ordenadas.
          </h1>
          <p className="max-w-prose text-base text-muted-foreground">
            La plataforma de la oficina de martillero público: catálogo de bienes,
            inscripción de postores y puja en sala y en línea en una sola secuencia.
          </p>
        </div>

        <Card className="w-full md:max-w-sm">
          <CardHeader>
            <CardTitle>Estamos preparando el catálogo</CardTitle>
            <CardDescription>
              Pronto podrás revisar los remates publicados, inscribirte y seguir la
              puja en vivo.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Mientras tanto, el equipo de la oficina continúa cargando los bienes y
              los próximos remates.
            </p>
          </CardContent>
          <CardFooter>
            <Button className="w-full" disabled>
              Ver remates
            </Button>
          </CardFooter>
        </Card>
      </main>

      <footer className="border-t">
        <div className="mx-auto w-full max-w-5xl px-6 py-4 text-sm text-muted-foreground">
          Oficina de martillero público · Chile
        </div>
      </footer>
    </div>
  );
}
