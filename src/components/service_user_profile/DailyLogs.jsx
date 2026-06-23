"use client"

import React from 'react';
import { FileText, ExternalLink, Trash2, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DailyLogs({ logs = [], handleDeleteLog, openDocument, handleCopy }) {
	return (
		<div className="space-y-6">
			<Card className="border border-black shadow-sm bg-[#FFFDD0]">
				<CardHeader>
					<div className="flex justify-between items-center mb-4">
						<h3 className="text-lg font-bold text-black flex items-center gap-2">
							<FileText size={20} /> Daily logs
						</h3>
					</div>
				</CardHeader>
				<CardContent className="p-0">
					{logs && logs.length > 0 ? (
						<div className="divide-y">
							{logs.map((log) => (
								<div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
									<div>
										<div className="text-xs text-gray-500">{log.date} · {log.time}</div>
										<div className="text-sm font-semibold text-black">{log.worker}</div>
										<p className="text-sm text-gray-700 mt-2 max-w-2xl">{log.note}</p>
									</div>
									<div className="flex items-center gap-2">
										{log.att && log.att.length > 0 && (
											<Button size="icon" variant="ghost" onClick={() => openDocument && openDocument(log.att[0].name)}>
												<ExternalLink size={16} />
											</Button>
										)}
										<Button size="icon" variant="ghost" onClick={() => handleCopy && handleCopy(log)}>
											<Copy size={16} />
										</Button>
										<Button size="icon" variant="ghost" onClick={() => handleDeleteLog && handleDeleteLog(log.id)}>
											<Trash2 size={16} />
										</Button>
									</div>
								</div>
							))}
						</div>
					) : (
						<div className="p-6 text-center text-sm text-gray-500">No logs found.</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
