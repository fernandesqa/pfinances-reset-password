import { Routes } from '@angular/router';
import { ResetPassword } from './reset-password/reset-password';
import { PageNotFound } from './page-not-found/page-not-found';

export const routes: Routes = [
    {path: 'redefinir-senha/:email', component: ResetPassword},
    {path: 'pagina-nao-encontrada', component: PageNotFound},
    {path: '**', redirectTo: 'pagina-nao-encontrada'}
];
