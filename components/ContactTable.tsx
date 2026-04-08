'use client'

import { useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Contact, SortDirection, SortField } from '@/types/contact'

interface Props {
  contacts: Contact[]
  onEdit: (contact: Contact) => void
  onDelete: () => void
}

const priorityBadge: Record<string, string> = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-green-100 text-green-700',
}

const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 }

export default function ContactTable({ contacts, onEdit, onDelete }: Props) {
  const [sortField, setSortField] = useState<SortField>('created_at')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDirection(d => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const sorted = useMemo(() => {
    return [...contacts].sort((a, b) => {
      let cmp = 0
      if (sortField === 'priority') {
        cmp = priorityOrder[a.priority] - priorityOrder[b.priority]
      } else if (sortField === 'created_at') {
        cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      } else {
        const av = a[sortField] ?? ''
        const bv = b[sortField] ?? ''
        cmp = av.localeCompare(bv)
      }
      return sortDirection === 'asc' ? cmp : -cmp
    })
  }, [contacts, sortField, sortDirection])

  async function handleDelete(id: string) {
    if (!confirm('Delete this contact?')) return
    await supabase.from('contacts').delete().eq('id', id)
    onDelete()
  }

  function SortIndicator({ field }: { field: SortField }) {
    if (sortField !== field) return <span className="text-gray-300 ml-1">↕</span>
    return <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
  }

  function ColHeader({ field, label }: { field: SortField; label: string }) {
    return (
      <th
        className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer select-none hover:text-gray-700"
        onClick={() => handleSort(field)}
      >
        {label}
        <SortIndicator field={field} />
      </th>
    )
  }

  if (contacts.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400 bg-white rounded-xl border border-gray-200">
        No contacts yet. Add your first one!
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <ColHeader field="name" label="Name" />
            <ColHeader field="company" label="Company" />
            <ColHeader field="role" label="Role" />
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Where Met
            </th>
            <ColHeader field="priority" label="Priority" />
            <ColHeader field="created_at" label="Added" />
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {sorted.map(contact => (
            <tr key={contact.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3 font-medium text-gray-900">{contact.name}</td>
              <td className="px-4 py-3 text-gray-600">{contact.company ?? '—'}</td>
              <td className="px-4 py-3 text-gray-600">{contact.role ?? '—'}</td>
              <td className="px-4 py-3 text-gray-600">{contact.where_met ?? '—'}</td>
              <td className="px-4 py-3">
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${priorityBadge[contact.priority]}`}>
                  {contact.priority}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-500 text-sm">
                {new Date(contact.created_at).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                <button
                  onClick={() => onEdit(contact)}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(contact.id)}
                  className="text-red-500 hover:text-red-700 text-sm font-medium"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
