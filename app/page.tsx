'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Contact } from '@/types/contact'
import ContactTable from '@/components/ContactTable'
import ContactForm from '@/components/ContactForm'

export default function Home() {
  const router = useRouter()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | undefined>(undefined)

  async function fetchContacts() {
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) setContacts(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchContacts()
  }, [])

  function handleEdit(contact: Contact) {
    setEditingContact(contact)
    setIsModalOpen(true)
  }

  function handleAddNew() {
    setEditingContact(undefined)
    setIsModalOpen(true)
  }

  function handleClose() {
    setIsModalOpen(false)
    setEditingContact(undefined)
  }

  function handleSuccess() {
    fetchContacts()
    router.refresh()
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Networking Tracker</h1>
          <p className="text-gray-500 mt-1">Manage your professional contacts</p>
        </div>
        <button
          onClick={handleAddNew}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + Add Contact
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading...</div>
      ) : (
        <ContactTable
          contacts={contacts}
          onEdit={handleEdit}
          onDelete={handleSuccess}
        />
      )}

      {isModalOpen && (
        <ContactForm
          contact={editingContact}
          onClose={handleClose}
          onSuccess={handleSuccess}
        />
      )}
    </main>
  )
}
