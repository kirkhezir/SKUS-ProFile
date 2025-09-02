import React, { useState, useMemo, useCallback } from 'react';
import {
  useMembers,
  useChurches,
  useCreateMember,
  useUpdateMember,
  useDeleteMember,
  useSearchMembers,
} from '../hooks/queries';
import type {
  Member,
  MemberCreate,
  MemberUpdate,
  MemberStatus,
} from '../types/api';

interface TransformedMember {
  id: number;
  name: string;
  email: string;
  phone: string;
  church: string;
  status: string;
  joinDate: string;
  ministry: string;
  address: string;
  emergencyContact: string;
  notes: string;
  avatar: string;
}

interface MemberFormData {
  name: string;
  email: string;
  phone: string;
  church: string;
  status: string;
  joinDate: string;
  ministry: string;
  address: string;
  emergencyContact: string;
  notes: string;
}

type ModalType = 'view' | 'edit' | 'add';
type SortOrder = 'asc' | 'desc';

/**
 * Members Component
 * Comprehensive member management interface with responsive design
 * Features: search, filter, sort, pagination, CRUD operations
 */
const Members: React.FC = () => {
  // Fetch real members data from API
  const { data: membersResponse } = useMembers();

  // Fetch churches data for dropdown options
  const { data: churchesResponse } = useChurches();

  // Helper function to convert form status to API status
  const mapFormStatusToApiStatus = (formStatus: string): MemberStatus => {
    switch (formStatus.toLowerCase()) {
      case 'active':
        return 'ACTIVE';
      case 'inactive':
        return 'INACTIVE';
      case 'visitor':
        return 'VISITOR';
      case 'transferred':
        return 'TRANSFERRED';
      default:
        return 'ACTIVE';
    }
  };

  // State management
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedChurch, setSelectedChurch] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalType, setModalType] = useState<ModalType>('view');
  const [selectedMember, setSelectedMember] =
    useState<TransformedMember | null>(null);
  const [formData, setFormData] = useState<MemberFormData>({
    name: '',
    email: '',
    phone: '',
    church: '',
    status: 'Active',
    joinDate: '',
    ministry: '',
    address: '',
    emergencyContact: '',
    notes: '',
  });

  const churches = useMemo(
    () => churchesResponse?.data || [],
    [churchesResponse?.data]
  );

  // Search functionality
  const { data: searchResults } = useSearchMembers(
    searchTerm,
    searchTerm.length >= 2
  );

  // Mutation hooks for CRUD operations
  const createMemberMutation = useCreateMember();
  const updateMemberMutation = useUpdateMember();
  const deleteMemberMutation = useDeleteMember();

  // Transform the API members data to match expected format
  const transformedMembers = useMemo((): TransformedMember[] => {
    const sourceData =
      searchTerm.length >= 2 && searchResults
        ? searchResults
        : membersResponse?.data || [];

    return sourceData.map((member: Member) => ({
      id: member.id,
      name: `${member.first_name} ${member.last_name}`,
      email: member.email || '',
      phone: member.phone || 'N/A',
      church: member.church?.name || 'Unknown',
      status: member.status || 'ACTIVE',
      joinDate: member.join_date || member.created_at,
      ministry: member.ministry || '',
      address: member.address || '',
      emergencyContact: member.emergency_contact_name || '',
      notes: member.notes || '',
      avatar:
        member.image_url ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(member.first_name + ' ' + member.last_name)}&background=3b82f6&color=ffffff&size=128`,
    }));
  }, [membersResponse?.data, searchResults, searchTerm]);

  const membersPerPage = 10;

  // Filter and search members
  const filteredMembers = useMemo(() => {
    return transformedMembers.filter(member => {
      // For search, if we have search results from API, those are already filtered by search term
      const matchesSearch =
        searchTerm.length < 2 ||
        (searchResults
          ? true
          : member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            member.phone.includes(searchTerm));

      const matchesChurch = !selectedChurch || member.church === selectedChurch;
      const matchesStatus = !selectedStatus || member.status === selectedStatus;

      return matchesSearch && matchesChurch && matchesStatus;
    });
  }, [
    transformedMembers,
    searchTerm,
    selectedChurch,
    selectedStatus,
    searchResults,
  ]);

  // Sort members
  const sortedMembers = useMemo(() => {
    return [...filteredMembers].sort((a, b) => {
      const aValue = a[sortBy as keyof TransformedMember];
      const bValue = b[sortBy as keyof TransformedMember];

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredMembers, sortBy, sortOrder]);

  // Paginate members
  const paginatedMembers = useMemo(() => {
    const startIndex = (currentPage - 1) * membersPerPage;
    return sortedMembers.slice(startIndex, startIndex + membersPerPage);
  }, [sortedMembers, currentPage]);

  const totalPages = Math.ceil(sortedMembers.length / membersPerPage);

  // Handle search
  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }, []);

  // Handle filter change
  const handleFilterChange = useCallback(
    (filterType: string, value: string) => {
      if (filterType === 'church') {
        setSelectedChurch(value);
      } else if (filterType === 'status') {
        setSelectedStatus(value);
      }
      setCurrentPage(1);
    },
    []
  );

  // Handle sort
  const handleSort = useCallback(
    (column: string) => {
      if (sortBy === column) {
        setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
      } else {
        setSortBy(column);
        setSortOrder('asc');
      }
    },
    [sortBy, sortOrder]
  );

  // Handle pagination
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  // Handle member actions
  const handleViewMember = useCallback((member: TransformedMember) => {
    setSelectedMember(member);
    setFormData({
      name: member.name,
      email: member.email,
      phone: member.phone,
      church: member.church,
      status: member.status,
      joinDate: member.joinDate,
      ministry: member.ministry,
      address: member.address,
      emergencyContact: member.emergencyContact,
      notes: member.notes,
    });
    setModalType('view');
    setShowModal(true);
  }, []);

  const handleEditMember = useCallback((member: TransformedMember) => {
    setSelectedMember(member);
    setFormData({
      name: member.name,
      email: member.email,
      phone: member.phone,
      church: member.church,
      status: member.status,
      joinDate: member.joinDate,
      ministry: member.ministry,
      address: member.address,
      emergencyContact: member.emergencyContact,
      notes: member.notes,
    });
    setModalType('edit');
    setShowModal(true);
  }, []);

  const handleAddMember = useCallback(() => {
    setSelectedMember(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      church: '',
      status: 'Active',
      joinDate: new Date().toISOString().split('T')[0],
      ministry: '',
      address: '',
      emergencyContact: '',
      notes: '',
    });
    setModalType('add');
    setShowModal(true);
  }, []);

  const handleDeleteMember = useCallback(
    async (memberId: number) => {
      if (window.confirm('Are you sure you want to delete this member?')) {
        try {
          await deleteMemberMutation.mutateAsync(memberId);
          // Success notification will be handled by the mutation
        } catch (error) {
          console.error('Failed to delete member:', error);
          alert('Failed to delete member. Please try again.');
        }
      }
    },
    [deleteMemberMutation]
  );

  // Handle form submission
  const handleFormSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      try {
        if (modalType === 'add') {
          // Convert form data to API format
          const [firstName, ...lastNameParts] = formData.name.split(' ');
          const lastName = lastNameParts.join(' ') || '';

          const memberData: MemberCreate = {
            first_name: firstName,
            last_name: lastName,
            email: formData.email || undefined,
            phone: formData.phone || undefined,
            address: formData.address || undefined,
            gender: 'MALE', // Default - would need gender field in form
            church_id: churches.find(c => c.name === formData.church)?.id || 1,
            status: mapFormStatusToApiStatus(formData.status),
            ministry: formData.ministry || undefined,
            notes: formData.notes || undefined,
            join_date: formData.joinDate || undefined,
            emergency_contact_name: formData.emergencyContact || undefined,
          };

          await createMemberMutation.mutateAsync(memberData);
        } else if (modalType === 'edit' && selectedMember) {
          // Convert form data to API format for update
          const [firstName, ...lastNameParts] = formData.name.split(' ');
          const lastName = lastNameParts.join(' ') || '';

          const updateData: MemberUpdate = {
            first_name: firstName,
            last_name: lastName,
            email: formData.email || undefined,
            phone: formData.phone || undefined,
            address: formData.address || undefined,
            church_id: churches.find(c => c.name === formData.church)?.id,
            status: mapFormStatusToApiStatus(formData.status),
            ministry: formData.ministry || undefined,
            notes: formData.notes || undefined,
            join_date: formData.joinDate || undefined,
            emergency_contact_name: formData.emergencyContact || undefined,
          };

          await updateMemberMutation.mutateAsync({
            id: selectedMember.id,
            data: updateData,
          });
        }

        setShowModal(false);
      } catch (error) {
        console.error('Failed to save member:', error);
        alert('Failed to save member. Please try again.');
      }
    },
    [
      modalType,
      formData,
      selectedMember,
      churches,
      createMemberMutation,
      updateMemberMutation,
    ]
  );

  // Handle form data change
  const handleFormChange = useCallback(
    (field: keyof MemberFormData, value: string) => {
      setFormData(prev => ({ ...prev, [field]: value }));
    },
    []
  );

  const getSortIcon = (column: string) => {
    if (sortBy !== column) {
      return (
        <svg
          className="w-4 h-4 opacity-30"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
          />
        </svg>
      );
    }

    return sortOrder === 'asc' ? (
      <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 4l9 9 9-9"
        />
      </svg>
    ) : (
      <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 20l-9-9-9 9"
        />
      </svg>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Members</h1>
          <p className="text-gray-600 mt-1">Manage your church members</p>
        </div>
        <button
          onClick={handleAddMember}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center gap-2"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            />
          </svg>
          Add Member
        </button>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="lg:col-span-2">
            <label
              htmlFor="search"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Search Members
            </label>
            <div className="relative">
              <input
                id="search"
                type="text"
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
              />
              <svg
                className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          {/* Church Filter */}
          <div>
            <label
              htmlFor="church-filter"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Church
            </label>
            <select
              id="church-filter"
              value={selectedChurch}
              onChange={e => handleFilterChange('church', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
            >
              <option value="">All Churches</option>
              {churches.map(church => (
                <option key={church.id} value={church.name}>
                  {church.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label
              htmlFor="status-filter"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Status
            </label>
            <select
              id="status-filter"
              value={selectedStatus}
              onChange={e => handleFilterChange('status', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
            >
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Showing {paginatedMembers.length} of {sortedMembers.length} members
            {searchTerm && ` matching "${searchTerm}"`}
          </p>
        </div>
      </div>

      {/* Members Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors duration-200"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-2">
                    Member
                    {getSortIcon('name')}
                  </div>
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors duration-200"
                  onClick={() => handleSort('church')}
                >
                  <div className="flex items-center gap-2">
                    Church
                    {getSortIcon('church')}
                  </div>
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors duration-200"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center gap-2">
                    Status
                    {getSortIcon('status')}
                  </div>
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors duration-200"
                  onClick={() => handleSort('joinDate')}
                >
                  <div className="flex items-center gap-2">
                    Join Date
                    {getSortIcon('joinDate')}
                  </div>
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedMembers.map(member => (
                <tr
                  key={member.id}
                  className="hover:bg-gray-50 transition-colors duration-200"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <img
                          className="h-10 w-10 rounded-full object-cover"
                          src={member.avatar}
                          alt={member.name}
                          onError={e => {
                            const target = e.target as HTMLImageElement;
                            target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=3b82f6&color=ffffff&size=128`;
                          }}
                        />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {member.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {member.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{member.church}</div>
                    <div className="text-sm text-gray-500">{member.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        member.status === 'Active'
                          ? 'bg-green-100 text-green-800'
                          : member.status === 'Inactive'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {member.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(member.joinDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleViewMember(member)}
                        className="text-blue-600 hover:text-blue-900 transition-colors duration-200"
                        title="View Member"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleEditMember(member)}
                        className="text-indigo-600 hover:text-indigo-900 transition-colors duration-200"
                        title="Edit Member"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteMember(member.id)}
                        className="text-red-600 hover:text-red-900 transition-colors duration-200"
                        title="Delete Member"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {sortedMembers.length === 0 && (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No members found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm
                ? 'Try adjusting your search criteria.'
                : 'Get started by adding a new member.'}
            </p>
            {!searchTerm && (
              <div className="mt-6">
                <button
                  onClick={handleAddMember}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  Add Member
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing page {currentPage} of {totalPages} ({sortedMembers.length}{' '}
              total members)
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Previous
              </button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNumber;
                  if (totalPages <= 5) {
                    pageNumber = i + 1;
                  } else if (currentPage <= 3) {
                    pageNumber = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNumber = totalPages - 4 + i;
                  } else {
                    pageNumber = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNumber}
                      onClick={() => handlePageChange(pageNumber)}
                      className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                        pageNumber === currentPage
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {modalType === 'view' && 'Member Details'}
                {modalType === 'edit' && 'Edit Member'}
                {modalType === 'add' && 'Add New Member'}
              </h2>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="modal-name"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Full Name *
                  </label>
                  <input
                    id="modal-name"
                    type="text"
                    value={formData.name}
                    onChange={e => handleFormChange('name', e.target.value)}
                    disabled={modalType === 'view'}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors duration-200"
                  />
                </div>

                <div>
                  <label
                    htmlFor="modal-email"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Email Address *
                  </label>
                  <input
                    id="modal-email"
                    type="email"
                    value={formData.email}
                    onChange={e => handleFormChange('email', e.target.value)}
                    disabled={modalType === 'view'}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors duration-200"
                  />
                </div>

                <div>
                  <label
                    htmlFor="modal-phone"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Phone Number
                  </label>
                  <input
                    id="modal-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={e => handleFormChange('phone', e.target.value)}
                    disabled={modalType === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors duration-200"
                  />
                </div>

                <div>
                  <label
                    htmlFor="modal-church"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Church *
                  </label>
                  <select
                    id="modal-church"
                    value={formData.church}
                    onChange={e => handleFormChange('church', e.target.value)}
                    disabled={modalType === 'view'}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors duration-200"
                  >
                    <option value="">Select Church</option>
                    {churches.map(church => (
                      <option key={church.id} value={church.name}>
                        {church.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="modal-status"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Status
                  </label>
                  <select
                    id="modal-status"
                    value={formData.status}
                    onChange={e => handleFormChange('status', e.target.value)}
                    disabled={modalType === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors duration-200"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="modal-joinDate"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Join Date
                  </label>
                  <input
                    id="modal-joinDate"
                    type="date"
                    value={formData.joinDate}
                    onChange={e => handleFormChange('joinDate', e.target.value)}
                    disabled={modalType === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors duration-200"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="modal-ministry"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Ministry
                </label>
                <input
                  id="modal-ministry"
                  type="text"
                  value={formData.ministry}
                  onChange={e => handleFormChange('ministry', e.target.value)}
                  disabled={modalType === 'view'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors duration-200"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-address"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Address
                </label>
                <textarea
                  id="modal-address"
                  value={formData.address}
                  onChange={e => handleFormChange('address', e.target.value)}
                  disabled={modalType === 'view'}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors duration-200"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-emergency"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Emergency Contact
                </label>
                <input
                  id="modal-emergency"
                  type="text"
                  value={formData.emergencyContact}
                  onChange={e =>
                    handleFormChange('emergencyContact', e.target.value)
                  }
                  disabled={modalType === 'view'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors duration-200"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-notes"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Notes
                </label>
                <textarea
                  id="modal-notes"
                  value={formData.notes}
                  onChange={e => handleFormChange('notes', e.target.value)}
                  disabled={modalType === 'view'}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors duration-200"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  {modalType === 'view' ? 'Close' : 'Cancel'}
                </button>
                {modalType !== 'view' && (
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                  >
                    {modalType === 'add' ? 'Add Member' : 'Save Changes'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Members;
