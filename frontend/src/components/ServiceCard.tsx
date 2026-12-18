import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

interface ServiceCardProps {
  title: string
  description: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  accentClass?: string
  ctaLabel?: string
}

export function ServiceCard({
  title,
  description,
  href,
  icon: Icon,
  accentClass = 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
  ctaLabel = 'Open Module',
}: ServiceCardProps) {
  const navigate = useNavigate()

  return (
    <Card className="group flex flex-col justify-between hover:shadow-md hover:border-primary/40 transition-all">
      <CardHeader>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${accentClass}`}>
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-between group-hover:border-primary/50"
          onClick={() => navigate(href)}
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </Button>
      </CardContent>
    </Card>
  )
}
