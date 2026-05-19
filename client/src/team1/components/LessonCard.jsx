<div className="bg-white p-6 rounded-2xl shadow">
  <h2 className="text-xl font-bold mb-4">Хичээлийн агуулга</h2>

  <div className="space-y-3">
    {lessons.map((lesson, index) => (
      <div
        key={index}
        className="flex justify-between items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100"
      >
        <div>
          <h3 className="font-semibold">{lesson.name}</h3>
          <p className="text-sm text-gray-500">{lesson.type}</p>
        </div>

        <div className="space-x-2">
          <button className="text-blue-500">Харах</button>
          <button className="text-green-500">Засах</button>
        </div>
      </div>
    ))}
  </div>
</div>