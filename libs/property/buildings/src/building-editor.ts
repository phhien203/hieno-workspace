import { DestroyRef, Service, inject } from '@angular/core'
import { Router } from '@angular/router'
import type { Building } from '@property/api-contract'
import { CurrentTenant } from '@property/tenancy'

/** Goes back to the list after a building is saved. */
@Service({ autoProvided: false })
export class BuildingEditor {
  private readonly router = inject(Router)
  private readonly destroyRef = inject(DestroyRef)
  readonly list = inject(CurrentTenant).link('buildings')

  async leave(saving: Promise<Building>): Promise<void> {
    const { name } = await saving
    // People can go to another page or company while we save. Do not pull them back.
    if (this.destroyRef.destroyed) return

    await this.router.navigate(this.list, { info: { saved: name } })
  }
}
