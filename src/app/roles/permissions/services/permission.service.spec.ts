
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { PermissionService } from './permission.service';
import { PermissionTree } from '../models/permission-tree.model';
import { PermissionBasic } from '../models/permission-basic.model';
import { Permission } from '../models/permission.model';
import { CreatePermissionCommand } from '../models/create-permission-command.model';

import { environment } from '../../../../environments/environment';
import {
  CACHE_TTL,
  STORAGE_PERMISSION_KEY,
} from '@shared/contants/storage.data';

import { HttpErrorHandlerService } from '@shared/servicies/http-error-handler/http-error-handler.service';

describe('PermissionService', () => {

  const API_URL = `${environment.apiUrl}/permissions`;

  let service: PermissionService;
  let httpTestingController: HttpTestingController;
  let httpErrorHandler: HttpErrorHandlerService;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        PermissionService,
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: HttpErrorHandlerService,
          useValue: {
            handle: vi.fn(),
          },
        },
      ],
    });

    service = TestBed.inject(PermissionService);
    httpTestingController = TestBed.inject(HttpTestingController);
    httpErrorHandler = TestBed.inject(HttpErrorHandlerService);
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.clear();
  });

  // ---------------------------------------------------------------------------
  // Initialization
  // ---------------------------------------------------------------------------

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ---------------------------------------------------------------------------
  // findPermissionTree
  // ---------------------------------------------------------------------------

  it('should fetch permission tree', () => {
    const mockTree: PermissionTree[] = [];

    service.findPermissionTree().subscribe(tree => {
      expect(tree).toEqual(mockTree);
    });

    const req = httpTestingController.expectOne(`${API_URL}/tree`);

    expect(req.request.method).toBe('GET');

    req.flush(mockTree);

    const cached = JSON.parse(
      localStorage.getItem(STORAGE_PERMISSION_KEY)!,
    );

    expect(cached.data).toEqual(mockTree);
    expect(cached.timestamp).toBeDefined();
  });

  it('should return cached permission tree without HTTP request', () => {
    const mockTree: PermissionTree[] = [];

    localStorage.setItem(
      STORAGE_PERMISSION_KEY,
      JSON.stringify({
        data: mockTree,
        timestamp: Date.now(),
      }),
    );

    service.findPermissionTree().subscribe(tree => {
      expect(tree).toEqual(mockTree);
    });

    httpTestingController.expectNone(`${API_URL}/tree`);
  });

  it('should refresh permission tree when forceRefresh is true', () => {
    const cachedTree: PermissionTree[] = [];
    const updatedTree: PermissionTree[] = [];

    localStorage.setItem(
      STORAGE_PERMISSION_KEY,
      JSON.stringify({
        data: cachedTree,
        timestamp: Date.now(),
      }),
    );

    service.findPermissionTree(true).subscribe(tree => {
      expect(tree).toEqual(updatedTree);
    });

    const req = httpTestingController.expectOne(`${API_URL}/tree`);

    expect(req.request.method).toBe('GET');

    req.flush(updatedTree);
  });

  it('should invalidate expired permission tree cache', () => {
    localStorage.setItem(
      STORAGE_PERMISSION_KEY,
      JSON.stringify({
        data: [],
        timestamp: Date.now() - CACHE_TTL - 1000,
      }),
    );

    service.findPermissionTree().subscribe();

    expect(localStorage.getItem(STORAGE_PERMISSION_KEY)).toBeNull();

    const req = httpTestingController.expectOne(`${API_URL}/tree`);

    req.flush([]);
  });

  it('should invalidate malformed permission tree cache', () => {
    localStorage.setItem(STORAGE_PERMISSION_KEY, 'invalid-json');

    service.findPermissionTree().subscribe();

    expect(localStorage.getItem(STORAGE_PERMISSION_KEY)).toBeNull();

    const req = httpTestingController.expectOne(`${API_URL}/tree`);

    req.flush([]);
  });

  it('should handle HTTP errors when fetching permission tree', () => {
    service.findPermissionTree().subscribe({
      error: () => {},
    });

    const req = httpTestingController.expectOne(`${API_URL}/tree`);

    req.flush('Server Error', {
      status: 500,
      statusText: 'Server Error',
    });

    expect(httpErrorHandler.handle).toHaveBeenCalled();
  });

  // ---------------------------------------------------------------------------
  // findPermissionCandidates
  // ---------------------------------------------------------------------------

  it('should fetch permission candidates by action', () => {
    const action = 'READ' as any;
    const mockCandidates: PermissionBasic[] = [];

    service.findPermissionCandidates(action).subscribe(candidates => {
      expect(candidates).toEqual(mockCandidates);
    });

    const req = httpTestingController.expectOne(
      `${API_URL}/parent-candidates/${action}`,
    );

    expect(req.request.method).toBe('GET');

    req.flush(mockCandidates);
  });

  // ---------------------------------------------------------------------------
  // create
  // ---------------------------------------------------------------------------

  it('should create permission and invalidate permission tree cache', () => {
    const request = {} as CreatePermissionCommand;
    const mockPermission = {} as Permission;

    localStorage.setItem(
      STORAGE_PERMISSION_KEY,
      JSON.stringify({
        data: [],
        timestamp: Date.now(),
      }),
    );

    service.create(request).subscribe(permission => {
      expect(permission).toEqual(mockPermission);
    });

    const req = httpTestingController.expectOne(API_URL);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);

    req.flush(mockPermission);

    expect(localStorage.getItem(STORAGE_PERMISSION_KEY)).toBeNull();
  });

});
