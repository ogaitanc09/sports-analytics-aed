import { NgModule } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatMenuModule } from '@angular/material/menu';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatTabsModule } from '@angular/material/tabs';

const modules = [
  MatToolbarModule, MatButtonModule, MatCardModule, MatInputModule,
  MatFormFieldModule, MatIconModule, MatTableModule, MatPaginatorModule,
  MatSortModule, MatSelectModule, MatOptionModule, MatProgressSpinnerModule,
  MatSnackBarModule, MatDialogModule, MatChipsModule, MatDividerModule,
  MatTooltipModule, MatGridListModule, MatListModule, MatSidenavModule,
  MatMenuModule, MatAutocompleteModule, MatTabsModule,
];

@NgModule({ imports: modules, exports: modules })
export class MaterialModule {}
